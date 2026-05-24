import { NextResponse } from 'next/server';
import { getUserFromRequest, getUser } from '../../../../lib/auth';

export async function GET(request: Request) {
  try {
    const payload = await getUserFromRequest(request);
    if (!payload) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }
    const user = getUser(payload.sub);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: user });
  } catch {
    return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
  }
}
