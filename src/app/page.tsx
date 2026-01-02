"use client";

import { Card } from "@/components/ui/card";
import { ArrowUpRight, ArrowDownRight, DollarSign, Wallet, TrendingUp } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell } from "recharts";
import { cn } from "@/lib/utils";

// Mock Data for UI Prototype
const MOCK_NAV_DATA = [
  { date: 'Jan', value: 10000 },
  { date: 'Feb', value: 12500 },
  { date: 'Mar', value: 11800 },
  { date: 'Apr', value: 13200 },
  { date: 'May', value: 14500 },
  { date: 'Jun', value: 14200 },
];

const MOCK_ALLOCATION = [
  { name: 'Nasdaq 1x', value: 60, color: '#0088FE' },
  { name: 'Nasdaq 2x', value: 20, color: '#00C49F' },
  { name: 'World', value: 15, color: '#FFBB28' },
  { name: 'Cash', value: 5, color: '#FF8042' },
];

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <div className="flex gap-2">
            <button className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50">
               Refresh Prices
            </button>
            <button className="px-4 py-2 bg-black text-white rounded-md text-sm font-medium hover:bg-gray-800">
               Add Transaction
            </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard title="Total Net Worth" value="€14,200.00" trend="+12.5%" icon={Wallet} />
        <KpiCard title="YTD Return" value="+8.4%" trend="+4.2%" icon={TrendingUp} />
        <KpiCard title="Cash Balance" value="€1,200.00" trend="" icon={DollarSign} />
        <KpiCard title="Day Change" value="+€240.00" trend="+1.1%" icon={ArrowUpRight} />
      </div>

      {/* Charts Section */}
      <div className="grid gap-4 md:grid-cols-7">
        
        {/* Main Chart */}
        <Card className="col-span-4 p-6 shadow-sm border-gray-200">
          <div className="mb-4">
            <h3 className="text-lg font-medium">Portfolio Performance</h3>
            <p className="text-sm text-gray-500">Net Asset Value over time</p>
          </div>
          <div className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MOCK_NAV_DATA}>
                    <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} tickFormatter={(val) => `€${val}`} />
                    <Tooltip 
                        contentStyle={{backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e5e7eb'}} 
                        formatter={(val: number | undefined) => [val !== undefined ? `€${val}` : '', 'Value']} 
                    />
                    <Area type="monotone" dataKey="value" stroke="#4f46e5" strokeWidth={2} fillOpacity={1} fill="url(#colorValue)" />
                </AreaChart>
             </ResponsiveContainer>
          </div>
        </Card>

        {/* Allocation Chart */}
        <Card className="col-span-3 p-6 shadow-sm border-gray-200">
          <div className="mb-4">
            <h3 className="text-lg font-medium">Asset Allocation</h3>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                  <Pie
                    data={MOCK_ALLOCATION}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {MOCK_ALLOCATION.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
               </PieChart>
            </ResponsiveContainer>
             <div className="flex flex-wrap gap-2 justify-center mt-4">
                {MOCK_ALLOCATION.map((item) => (
                    <div key={item.name} className="flex items-center text-xs">
                        <span className="w-3 h-3 rounded-full mr-1" style={{backgroundColor: item.color}}></span>
                        {item.name} ({item.value}%)
                    </div>
                ))}
             </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function KpiCard({ title, value, trend, icon: Icon }: any) {
    const isPositive = trend.startsWith('+');
    return (
        <Card className="p-6 border-gray-200 shadow-sm">
            <div className="flex flex-row items-center justify-between pb-2">
                <h3 className="tracking-tight text-sm font-medium text-gray-500">{title}</h3>
                <Icon className="h-4 w-4 text-gray-400" />
            </div>
            <div className="flex flex-col">
                <div className="text-2xl font-bold">{value}</div>
                {trend && (
                    <p className={cn("text-xs font-medium mt-1", isPositive ? "text-green-600" : "text-red-600")}>
                        {trend} from last month
                    </p>
                )}
            </div>
        </Card>
    )
}
