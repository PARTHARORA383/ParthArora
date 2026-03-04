type QuoteProps = {
  children: React.ReactNode;
};

export function Quote({ children }: QuoteProps) {
  return (
    <div className="w-full flex justify-center py-10">
      <p className="text-xl md:text-2xl text-center leading-relaxed max-w-2xl font-medium">
        <span className="text-3xl mr-1">“</span>
        {children}
        <span className="text-3xl ml-1">”</span>
      </p>
    </div>
  );
}
