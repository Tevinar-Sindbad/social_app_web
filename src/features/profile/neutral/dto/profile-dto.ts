/**
 * Serializable profile payload shared across server/client transport.
 */
export type ProfileDto = Readonly<{
  id: string;
  name: string;
}>;
