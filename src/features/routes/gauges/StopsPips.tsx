export function StopsPips({ stops }: { stops: number }) {
  return (
    <div className="mt-4 flex items-center" aria-hidden="true">
      {Array.from({ length: stops }, (_, index) => (
        <div key={index} className="flex flex-1 items-center last:flex-none">
          <span className="h-3 w-3 rounded-full bg-primary" />
          {index < stops - 1 ? <span className="h-px flex-1 bg-input" /> : null}
        </div>
      ))}
    </div>
  );
}
