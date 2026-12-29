# How Arpiji schedules running

The engine is a planning aid. No recipe prevents injury or guarantees race completion. Runners with health concerns should consult a qualified professional. Race targets are aspirations. They do not set training pace.

## Inputs and units

Config includes a weekly or race objective, start, optional target time, seven indexed weekdays, runner history and preferences. Inputs use meters, seconds and seconds per kilometer. Easy pace comes from the supplied easy pace, then a recent result with a conservative allowance, then weekly time and distance. With no pace, estimates use 450 seconds per km for conversion and show effort guidance. A recent result and an easy run do not necessarily represent the same conditions.

## Generator version 1

1. Validate bounds and feasibility. Reject zero availability, incompatible fixed frequencies, invalid race windows and a race on a rest day. Flag targets far above recent history, very short preparations, unrealistic pace, ultra-specific needs and time constraints. A race has its own time warning and stays on the selected date.
2. Form local calendar weeks from Monday or Sunday. The first week may be partial, and a weekly plan ends exactly on its selected end date, so the final week may be partial too. The week count includes partial weeks. Add a seven-day recovery window after a race. Base, build, peak and taper depend on available weeks, race distance and training frequency. A week containing the race counts it separately from training.
3. Use recent distance, or derive it from training time. With neither, start with at most 5 km distributed over sessions. Weekly load increases by 4%, 6% or 8% in the progressive model until capped. Repeat mode keeps the target for the chosen number of weeks. Every fourth eligible build/base week uses 76% of the working volume. Taper multipliers are 80% then 60% when both weeks apply. Race week scales other training to 35% and reserves the day before competition.
4. Evaluate at most 128 subsets of available weekdays. Respect rest, availability and beginner recovery. Reward requested session count, long-day preference, spacing and time capacity. Allocate at most one quality session a week, away from long efforts. Shorten sessions to the daily time limit. Offer selected cross-training on a separate available day.
5. Use warm-up, work, recovery and cool-down blocks when relevant. Alternate repeated pairs. Distances in blocks are estimates proportional to duration. The final block absorbs rounding. A session total must equal its parts within 0.01 m and exactly in seconds. Weekly totals sum rounded session values and can differ from targets by a few meters or seconds.
6. Check dates, collisions, loads, pace ranges and limits before persistence. Identical configuration yields identical dated sessions. UUIDs and wall-clock timestamps are outside this function.

Riegel prediction uses time × (new distance / original distance) raised to an adjustable exponent, default 1.06. Split times use a normalized quadratic elapsed-time curve with a small positive or negative tilt. The last fractional split always reaches the requested total.

## Evidence and limits

The [NHS Couch to 5K plan](https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/couch-to-5k-running-plan/) informs beginner run/walk and rest choices. A [review of running injuries and training parameters](https://pubmed.ncbi.nlm.nih.gov/34478518/) informs the decision to avoid a universal mileage threshold. A [systematic review of endurance tapering](https://pubmed.ncbi.nlm.nih.gov/37163550/) informs reduced pre-race volume. The exact coefficients, phase lengths, pacing allowances and warnings are product heuristics. They have no clinical validation. This road-running model omits terrain, weather, fueling, training stress from other sports and specialist ultra preparation.
