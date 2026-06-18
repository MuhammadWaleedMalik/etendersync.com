import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Order from '@/models/Order';
import User from '@/models/User';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const tokenUser = await getCurrentUser();
    if (!tokenUser) {
      return NextResponse.json({ error: 'You must be logged in to purchase a package' }, { status: 401 });
    }

    if (tokenUser.role === 'admin') {
      return NextResponse.json({ error: 'Admin cannot purchase packages' }, { status: 400 });
    }

    const body = await request.json();
    const { package: pkg, cardHolder, cardNumber, expiry, cvv } = body;

    if (!pkg || !cardHolder || !cardNumber || !expiry || !cvv) {
      return NextResponse.json({ error: 'All payment fields are required' }, { status: 400 });
    }

    if (!['basic', 'standard', 'premium'].includes(pkg)) {
      return NextResponse.json({ error: 'Invalid package' }, { status: 400 });
    }

    if (cardNumber.replace(/\s/g, '').length !== 16) {
      return NextResponse.json({ error: 'Invalid card number' }, { status: 400 });
    }

    const cardLastFour = cardNumber.replace(/\s/g, '').slice(-4);

    await connectDB();

    const order = await Order.create({
      userId: tokenUser.userId,
      userEmail: tokenUser.email,
      package: pkg,
      cardHolder: cardHolder.trim(),
      cardLastFour,
      status: 'active',
    });

    // Update user's package
    await User.findByIdAndUpdate(tokenUser.userId, {
      package: pkg,
      packageStatus: 'active',
    });

    return NextResponse.json(
      {
        success: true,
        order: {
          id: order._id.toString(),
          package: order.package,
          cardLastFour: order.cardLastFour,
          status: order.status,
        },
        message: `${pkg.charAt(0).toUpperCase() + pkg.slice(1)} package activated successfully!`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const tokenUser = await getCurrentUser();
    if (!tokenUser) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    await connectDB();

    const orders = await Order.find({ userId: tokenUser.userId }).sort({ createdAt: -1 });
    return NextResponse.json({ orders });
  } catch (error) {
    console.error('Get orders error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
