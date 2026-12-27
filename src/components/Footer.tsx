export default function Footer() {
  return (
    <footer className="bg-tinta px-5 pb-8 text-sm text-rubor/70 md:px-10">
      <p className="mx-auto max-w-7xl border-t border-petalo/25 pt-6">
        © {new Date().getFullYear()} KABA Beauty
      </p>
    </footer>
  )
}
