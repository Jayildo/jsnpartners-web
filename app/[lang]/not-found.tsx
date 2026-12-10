import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] items-center pt-20">
      <div className="container-x">
        <p className="font-serif text-7xl text-gold italic">404</p>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight">페이지를 찾을 수 없습니다 · Page not found</h1>
        <div className="mt-8 flex gap-3">
          <Link href="/ko" className="btn btn-gold">홈으로</Link>
          <Link href="/en" className="btn btn-outline">Home</Link>
        </div>
      </div>
    </section>
  );
}
