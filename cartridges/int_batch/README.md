# Batch Feeds (int_batch)

Provides a replacement for Integration Framework (IF) batch import/export (IMPEX) feeds intended for us with the (currently) beta Job's Framework.

Supports uploading and downloading from Amazon S3.

* To see available jobs in this cartridge see [Job Documentation](JOBS.md) and the pipelines/scripts in the `int_batch` cartridge.

## Installation / Integration

* Add the int_batch cartridge to your solution and storefront/business manager cartridge paths
* Use the provided example `metadata/` (in migration form) for examples and initial setup of Jobs, services and metadata.
    - Note: Integrators will also need to configure their cartridge paths

### Using With Amazon S3

In order to upload/download files from S3 a service framework service must be set up and named "batch.s3". An example has been provided in the `metadata/` folder

#### Create a bucket (or buckets) to store files on AWS

At least one bucket must be created to upload/download from.

Some recommendations (but not requirements):

* Turning on versioning along with an object lifecycle configuration can help you support auditing and retrieval of previously deleted files.
    - See http://docs.aws.amazon.com/AmazonS3/latest/dev/Versioning.html and http://docs.aws.amazon.com/AmazonS3/latest/dev/object-lifecycle-mgmt.html
* Turning on S3 logging can help you support debugging and audit trails of the files moving trough your buckets
    - See http://docs.aws.amazon.com/AmazonS3/latest/dev/ServerLogs.html

#### Create access credentials to access the bucket

* In IAM create a user or users to support access to your newly created bucket. At minimum for upload/download your user should have the following IAM policy (using `example-bucket` as the bucket name and `development/` as the folder or "prefix")

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "s3:ListAllMyBuckets"
            ],
            "Resource": [
                "*"
            ]
        },
        {
            "Action": [
                "s3:ListBucket"
            ],
            "Effect": "Allow",
            "Resource": [
                "arn:aws:s3:::example-bucket*"
            ],
            "Condition": {
                "StringLike": {
                    "s3:prefix": [
                        "",
                        "development/"
                    ]
                }
            }
        },
        {
            "Effect": "Allow",
            "Action": [
                "s3:ListBucket",
                "s3:PutObject",
                "s3:GetObject",
                "s3:DeleteObject"
            ],
            "Resource": [
                "arn:aws:s3:::example-bucket/development/*"
            ]
        }
    ]
}
```

Some recommendations (not requirements):

* Creating a separate user for each environment along with separate folders can help structure, separate development activities and improve security. For instance you may want to make a `abc-development`, `abc-staging` and `abc-production` users with access to respective "folders" in your bucket or perhaps their own unique buckets.
    - Sandbox development can use the `abc-development` user, a unique sandbox user account or perhaps even unique users for each sandbox.

#### Configure the service crendential in Service Framework

In business add or update the service credential used for the `batch.s3` service using your ACCESS_KEY_ID and SECRET_ACCESS_KEY obtained when creating your IAM user above.

Be sure to update the custom attributes for the Bucket Name and Prefix (if applicable).

![service credential](documentation/credentials.png)

#### Configure Jobs

See [Job Reference](JOBS.md)

* Configure your new jobs or modify the examples provided.

## License

This software is Copyright 2015-2016 PixelMEDIA, Inc. All Rights Reserved.
Use of this software is only allowed under the expressed written permission of PixelMEDIA, Inc. Any other use is strictly prohibited
