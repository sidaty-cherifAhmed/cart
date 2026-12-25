package com.carlot.car_lot.dto;

/**
 * The "needs action today" block of the dashboard: four things that wait for a decision.
 * Each card says how many there are, and (when it makes sense) how much money is involved
 * and how long the worst one has been waiting. The screen turns each card into a link to the filtered list.
 */
public record AttentionResponse(
        Item overdueRentals,      // cars that should already be back: call the customer
        Item unpaidRentals,       // cars that came back but the customer still owes money: collect it
        Item lateInstallments,    // installment sales whose due date has passed and still have a balance
        Item longReservations,    // reservations that block a car for too long
        int reservationDaysLimit  // what "too long" means for a reservation (from the settings), for the screen text
) {

    /**
     * One card.
     * count      = how many items need action (0 means: all good, show a calm card)
     * amount     = the money still to collect, or null when the card has no money
     * oldestDays = how many days the worst item has been waiting, or null when there is none
     */
    public record Item(long count, Long amount, Long oldestDays) {

        /** A card with nothing to do. */
        public static Item none() {
            return new Item(0, null, null);
        }
    }
}
