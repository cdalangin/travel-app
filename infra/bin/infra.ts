#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib/core';
import { AuthStack } from '../lib/auth-stack';

const app = new cdk.App();
new AuthStack(app, 'AuthStack', { env: { region: 'us-east-2' } });