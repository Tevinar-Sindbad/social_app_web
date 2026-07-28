import 'server-only';
import 'reflect-metadata';

import { container } from 'tsyringe';
import { registerAuthDependencies } from './features/register-auth-dependencies';
import { registerChatDependencies } from './features/register-chat-dependencies';
import { registerCoreDependencies } from './register-core-dependencies';
import { registerPostDependencies } from './features/register-post-dependencies';
import { registerProfileDependencies } from './features/register-profile-dependencies';
import { registerShellDependencies } from './register-shell-dependencies';

/**
 * Global server-side tsyringe container used as the composition root.
 */
export const serverContainer = container.createChildContainer();

registerCoreDependencies(serverContainer);
registerShellDependencies(serverContainer);

// Features

registerAuthDependencies(serverContainer);
registerChatDependencies(serverContainer);
registerPostDependencies(serverContainer);
registerProfileDependencies(serverContainer);
