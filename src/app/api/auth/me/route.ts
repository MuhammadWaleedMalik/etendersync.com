import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const tokenUser = await getCurrentUser();
    if (!tokenUser) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Admin user — return from env
    if (tokenUser.role === 'admin') {
      return NextResponse.json({
        user: {
          id: 'admin',
          email: tokenUser.email,
          role: 'admin',
          name: 'Admin',
          fullName: 'Administrator',
          package: 'premium',
          packageStatus: 'active',
        },
      });
    }

    await connectDB();
    const user = await User.findById(tokenUser.userId).select('-password');
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        email: user.email,
        role: user.role,
        name: user.name,
        fullName: user.fullName,
        description: user.description,
        experience: user.experience,
        age: user.age,
        package: user.package,
        packageStatus: user.packageStatus,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error('Me route error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
