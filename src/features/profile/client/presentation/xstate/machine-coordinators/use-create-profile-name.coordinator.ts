import 'client-only';

import { useCreateProfileNameMachineAccessor } from '../machine-bindings/create-profile-name/use-create-profile-name-machine.accessor';
import { useOnCreateProfileNameCreated } from '../machine-bindings/create-profile-name/use-create-profile-name-machine.emitted-events';

/**
 * Exposes create-profile-name machine state and public events.
 */
export function useCreateProfileNameCoordinator(
  params?: Readonly<{
    onProfileCreated?: () => void;
  }>,
) {
  const createProfileName = useCreateProfileNameMachineAccessor();

  useOnCreateProfileNameCreated(() => {
    params?.onProfileCreated?.();
  });

  return createProfileName;
}
