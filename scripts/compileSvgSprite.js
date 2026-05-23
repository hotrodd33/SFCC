const fs = require('fs');
const SVGSpriter = require('svg-sprite');
const glob = require('glob');
const path = require('path');
const mkdirp = require('mkdirp');
const File = require('vinyl');

// Dynamically import chalk
let chalk;
import('chalk').then((chalkModule) => {
  chalk = chalkModule.default; // Chalk is a default export
  runTasks();
}).catch((err) => {
  console.error(`Error loading chalk: ${err.message}`);
  process.exit(1);
});

// Configuration for SVG sprite generation
const config = {
  mode: {
    symbol: {
      dest: '',
      sprite: ''
    }
  },
  shape: {
    id: {
      generator: 'svg-%s'
    }
  }
};

// Function to generate the SVG sprite
const generateSprite = (src, { dest }) => {
  config.mode.symbol.dest = path.dirname(dest);
  config.mode.symbol.sprite = path.basename(dest);
  const spriter = new SVGSpriter(config);
  const files = glob.sync(src);
  const cwd = process.cwd();

  if (files.length) {
    console.log(`Building SVG sprite from ${src}`);
    files.forEach(file => {
      spriter.add(
        new File({
          path: path.join(cwd, file),
          base: path.join(cwd, file.substring(0, file.length - path.basename(file).length)),
          contents: fs.readFileSync(file)
        })
      );
    });

    spriter.compile((error, result) => {
      if (error) {
        console.error(chalk.red(`Error compiling SVG sprite: ${error.message}`));
        return;
      }
      const { symbol } = result;
      Object.values(symbol).forEach(({ path: outputPath, contents }) => {
        mkdirp.sync(path.dirname(outputPath));
        fs.writeFileSync(outputPath, contents);
        console.log(chalk.green(`Wrote sprite file: ${outputPath}`));
      });
    });
  } else {
    console.log(chalk.yellow('No SVG files found.'));
  }
};

// Path to your package.json file
const packageJsonPath = path.resolve(process.cwd(), 'package.json');

// Function to run tasks
const runTasks = () => {
  // Read package.json to get the tasks
  let tasks;
  try {
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    tasks = packageJson.tasks || [];
  } catch (error) {
    console.error(chalk.red(`Error reading package.json: ${error.message}`));
    process.exit(1);
  }

  // Check if tasks exist and run the task
  if (tasks.length > 0) {
    tasks.forEach(task => {
      const { src, args: { dest } } = task;

      if (task.task === "scripts/compileSvgSprite") {
        console.log(`Running task for ${src} -> ${dest}`);
        generateSprite(src, { dest });
      } else {
        console.error(chalk.red(`Unknown task: ${task.task}`));
      }
    });
  } else {
    console.log(chalk.yellow('No tasks found in package.json'));
  }
};
