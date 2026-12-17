import { getSessionUser } from '@/lib/auth';
import { json, route } from '@/lib/api';

export const GET = route(async () => {
  const user = await getSessionUser();
  return json({ user });
});
