"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-x py-24 text-center">
      <h1 className="text-2xl font-extrabold text-slate-900">Something went wrong</h1>
      <p className="mt-2 font-bangla text-slate-500">কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।</p>
      <button onClick={reset} className="btn-primary mt-6">Try again</button>
    </div>
  );
}
