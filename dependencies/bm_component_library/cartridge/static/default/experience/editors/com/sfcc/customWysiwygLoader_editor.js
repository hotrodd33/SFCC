// Code in the client-side JavaScript file for the trigger editor
(() => {
  let localization;
  let inputEl;
  let buttonEl;
 
  subscribe('sfcc:ready', async ({ value, config, isDisabled, isRequired, dataLocale, displayLocale }) => { 
    // Extract `localization` data from `config`
    ({ localization = {} } = config);
 
    // Initialize the DOM
    const template = obtainTemplate();
    const clone = document.importNode(template.content, true);
    document.body.appendChild(clone);
 
    // Obtain DOM elements and apply event handlers
    inputEl = document.querySelector('input');
    buttonEl = document.querySelector('button');
    buttonEl.addEventListener('click', handleBreakoutOpen);
 
    // Update <input> value
    inputEl.value = obtainDisplayValue(value);
  });
 
  function obtainTemplate() {
    const { placeholder, buttonBreakout } = localization;
    const template = document.createElement('template');
    template.innerHTML = `
<div class="slds-grid slds-grid_vertical-align-center">
  <div class="slds-col slds-grow">
    <input type="hidden" disabled class="slds-input" placeholder="${placeholder}">
  </div>
  <div class="slds-col slds-grow-none">
    <button type="button" class="slds-button slds-button_neutral">${buttonBreakout}</button>
  </div>
</div>`;
    return template;
  }
 
  function obtainDisplayValue(value) {
    return typeof value === 'object' && value != null && typeof value.value === 'string' ? value.value : null;
  }
 
  function handleBreakoutOpen() {
    const { titleBreakout } = localization;
 
    emit({
      type: 'sfcc:breakout',
      payload: {
        id: 'customWysiwyg_breakout',
        title: titleBreakout
      }
    }, handleBreakoutClose);
  }
 
  function handleBreakoutClose({ type, value }) {
    if (type === 'sfcc:breakoutApply') {
      handleBreakoutApply(value);
    } else {
      handleBreakoutCancel();
    }
  }
 
  function handleBreakoutCancel() {
    console.log('magical-trigger::sfcc:breakoutCancel');
 
    // Grab focus
    buttonEl && buttonEl.focus();
  }
 
  function handleBreakoutApply(value) {
    console.log('magical-trigger::sfcc:breakoutApply');
 
    // Update <input> value
    inputEl.value = obtainDisplayValue(value);
 
    // Emit value update to Page Designer
    emit({
      type: 'sfcc:value',
      payload: value
    });
 
    // Grab focus
    buttonEl && buttonEl.focus();
  }
  // 1)
  subscribe('sfcc:ready', () => {
    // Once the editor is ready, a `sfcc:breakout` event can be sent. Usually
    // this happens when a user clicks on a certain <button> or interacts with the trigger editor in some way
    const openButtonEl = document.querySelector('#myOpenBtn');
    openButtonEl.addEventListener('click', handleBreakoutOpen);
  });

  // 3b)
  subscribe('sfcc:breakout', ({ id }) => {
    // Once the Page Designer host application opens a breakout on the trigger editor's behalf,
    // it informs the trigger about its newly created breakout via a `sfcc:breakout`
    // event. The important property of the payload is the "id" which can be stored
    // to be used later to explicitly close a certain breakout component. There is
    // no hard requirement listening to this event in case the custom code inside
    // the triggering editor doesn't have to explicitly close a certain breakout
    // programmatically. Usually a breakout will be closed by the breakout itself,
    // either via the custom code inside the breakout CAE, or via user interaction
    // with a built-in <button> in a breakout's footer section.
  });

  // 6a)
  subscribe('sfcc:breakoutCancel', ({ id,  }) => {
    // ...
  });

  // 6b)
  subscribe('sfcc:breakoutApply', ({ id, value }) => {
    // ...

    // Emit value update to Page Designer
    emit({
      type: 'sfcc:value',
      payload: value
    });
  });

  function handleBreakoutOpen() {
    // 2)
    // The user interacted with the <button> and the triggering CAE requests that Page Designer
    // open a breakout on its behalf using a certain editor ID. This ID refers
    // to the key under which an editor has been put into the "dependencies" key-
    // value store of the triggering editor's configuration. This time no callback
    // is provided along with the event emission.
    emit({
      type: 'sfcc:breakout',
      payload: {
        id: 'customWysiwyg_breakout',
        title: 'The title to be displayed in the modal'
      }
    });
  }
})();