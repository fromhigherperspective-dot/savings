import { NextRequest, NextResponse } from 'next/server';
import { kv } from '@vercel/kv';

interface Transaction {
  id: string;
  amount: number;
  type: "income" | "savings" | "withdrawal";
  category?: string;
  reason?: string;
  user: "Nuone" | "Kate";
  date: string;
}

interface BudgetData {
  users: {
    Nuone: {
      total: number;
      transactions: Transaction[];
    };
    Kate: {
      total: number;
      transactions: Transaction[];
    };
  };
  grandTotal: number;
  goal: number;
  transactions: Transaction[];
}

const DEFAULT_DATA: BudgetData = {
  users: {
    Nuone: {
      total: 0,
      transactions: []
    },
    Kate: {
      total: 0,
      transactions: []
    }
  },
  grandTotal: 0,
  goal: 150000,
  transactions: []
};

export async function GET() {
  try {
    let data = await kv.get<BudgetData>('budget-data');
    
    if (!data) {
      // Initialize with default data if not found
      await kv.set('budget-data', DEFAULT_DATA);
      data = DEFAULT_DATA;
    }
    
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error loading budget data:', error);
    return NextResponse.json(DEFAULT_DATA);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    let data = await kv.get<BudgetData>('budget-data') || DEFAULT_DATA;

    if (body.type === 'addTransaction') {
      const transaction: Transaction = body.transaction;
      
      // Add to main transactions array
      data.transactions.push(transaction);
      
      // Update user-specific data
      data.users[transaction.user].transactions.push(transaction);
      
      // Update totals
      if (transaction.type === 'withdrawal') {
        data.users[transaction.user].total -= transaction.amount;
        data.grandTotal -= transaction.amount;
      } else {
        data.users[transaction.user].total += transaction.amount;
        data.grandTotal += transaction.amount;
      }
      
    } else if (body.type === 'updateGoal') {
      data.goal = body.goal;
    }

    // Save updated data to KV store
    await kv.set('budget-data', data);
    
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error updating budget data:', error);
    return NextResponse.json({ error: 'Failed to update data' }, { status: 500 });
  }
}