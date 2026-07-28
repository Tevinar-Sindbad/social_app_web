import 'client-only';
import 'reflect-metadata';

import { registerAuthDependencies } from '@/shell/client/dependencies/features/register-auth-dependencies';
import { registerChatDependencies } from '@/shell/client/dependencies/features/register-chat-dependencies';
import { registerPostDependencies } from '@/shell/client/dependencies/features/register-post-dependencies';
import { registerProfileDependencies } from '@/shell/client/dependencies/features/register-profile-dependencies';
import { container } from 'tsyringe';
import { registerCoreDependencies } from './register-core-dependencies';
import { registerShellDependencies } from './register-shell-dependencies';

/**
 * Global client-side tsyringe container used as the browser composition root.
 */
export const clientContainer = container.createChildContainer();

registerCoreDependencies(clientContainer);

// Features

registerAuthDependencies(clientContainer);
registerChatDependencies(clientContainer);
registerPostDependencies(clientContainer);
registerProfileDependencies(clientContainer);
registerShellDependencies(clientContainer);
