import type { Seat } from '../types';

type Props = {
  seats: Seat[];
  selectedIds: number[];
  toggleSeat: (seat: Seat) => void;
};

export default function SeatPicker({ seats, selectedIds, toggleSeat }: Props) {
  const rows = seats.reduce<Record<string, Seat[]>>((acc, seat) => {
    acc[seat.row_label] ||= [];
    acc[seat.row_label].push(seat);
    return acc;
  }, {});

  return (
    <section className="seat-section">
      <div className="screen">Màn hình</div>
      <div className="seat-map">
        {Object.entries(rows).map(([row, rowSeats]) => (
          <div className="seat-row" key={row}>
            <span className="row-label">{row}</span>
            {rowSeats.map((seat) => {
              const selected = selectedIds.includes(seat.id);
              return (
                <button
                  key={seat.id}
                  className={`seat ${seat.booked ? 'booked' : ''} ${selected ? 'selected' : ''} ${seat.seat_type.toLowerCase()}`}
                  disabled={seat.booked}
                  onClick={() => toggleSeat(seat)}
                  title={`${seat.row_label}${seat.seat_number} - ${seat.seat_type}`}
                >
                  {seat.seat_number}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="legend">
        <span><i className="seat-dot available" /> Còn trống</span>
        <span><i className="seat-dot selected" /> Đang chọn</span>
        <span><i className="seat-dot booked" /> Đã đặt</span>
      </div>
    </section>
  );
}
