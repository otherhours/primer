const labels = new Map([
  ['pending', 'Pending review'],
  ['approved', 'Approved'],
  ['rejected', 'Rejected'],
]);

export function expenseLabel(state) {
  return labels.get(state) ?? 'Unknown status';
}
