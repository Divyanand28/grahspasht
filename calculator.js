// ============================================================
// Grah Spasht Calculator — JavaScript (exact Python port)
// ============================================================

// --- Constants (exact match) ---
const ANSH_PER_RASHI  = 30;
const KALA_PER_ANSH   = 60;
const VIPLA_PER_KALA  = 60;

// --- to_vipla_from_rashi(rashi, ansh, kala, vipla) ---
function to_vipla_from_rashi(rashi, ansh, kala, vipla) {
    return (
        rashi * ANSH_PER_RASHI * KALA_PER_ANSH * VIPLA_PER_KALA +
        ansh  * KALA_PER_ANSH * VIPLA_PER_KALA +
        kala  * VIPLA_PER_KALA +
        vipla
    );
}

// --- from_vipla_to_rashi_units(total_vipla) ---
function from_vipla_to_rashi_units(total_vipla) {
    let kala  = Math.floor(total_vipla / VIPLA_PER_KALA);
    let vipla = total_vipla % VIPLA_PER_KALA;

    let ansh  = Math.floor(kala / KALA_PER_ANSH);
    kala      = kala % KALA_PER_ANSH;

    let rashi = Math.floor(ansh / ANSH_PER_RASHI);
    ansh      = ansh % ANSH_PER_RASHI;

    return [rashi, ansh, kala, vipla];
}

// --- parse_ishtkaal_input(s) ---
function parse_ishtkaal_input(s) {
    let parts = s.trim().split(/\s+/);

    if (parts.length === 1) {
        return parseFloat(parts[0]);
    }

    if (parts.length !== 3) {
        throw new Error("Ishtkaal must be PAL or ghati pal vipal");
    }

    let ghati = parseInt(parts[0], 10);
    let pal   = parseInt(parts[1], 10);
    let vipal = parseInt(parts[2], 10);

    return ghati * 60 + pal + vipal / 60;
}

// ============================================================
// GRAH GATI — DIRECT T1 - T2
// ============================================================
// T1 aur T2 ka direct antar nikalta hai.
// Existing Grah Spasht calculation ko bilkul touch nahi karta.
// ============================================================

function calculateGrahGati(data) {

    // T1
    let t1 = data.t1
        .split(/\s+/)
        .map(function(x) {
            return parseInt(x, 10);
        });

    // T2
    let t2 = data.t2
        .split(/\s+/)
        .map(function(x) {
            return parseInt(x, 10);
        });

    // T1 ko total vipla mein convert
    let v1 = to_vipla_from_rashi(
        t1[0],
        t1[1],
        t1[2],
        t1[3]
    );

    // T2 ko total vipla mein convert
    let v2 = to_vipla_from_rashi(
        t2[0],
        t2[1],
        t2[2],
        t2[3]
    );

    // T1 - T2 ka direct difference
    let diff_vipla = Math.abs(v1 - v2);

    // Difference ko Rashi-Ansh-Kala-Vipla mein convert
    let [r, a, k, v] = from_vipla_to_rashi_units(diff_vipla);

    return r + " rashi " +
           a + " ansh " +
           k + " kala " +
           v + " vipla";
}


// --- calculate(data) ---
function calculate(data) {

    // t1 = list(map(int, data["t1"].split()))
    let t1 = data.t1.split(/\s+/).map(function(x) {
        return parseInt(x, 10);
    });

    // t2 = list(map(int, data["t2"].split()))
    let t2 = data.t2.split(/\s+/).map(function(x) {
        return parseInt(x, 10);
    });

    // v1 = to_vipla_from_rashi(*t1)
    let v1 = to_vipla_from_rashi(
        t1[0],
        t1[1],
        t1[2],
        t1[3]
    );

    // v2 = to_vipla_from_rashi(*t2)
    let v2 = to_vipla_from_rashi(
        t2[0],
        t2[1],
        t2[2],
        t2[3]
    );

    // diff_vipla = abs(v1 - v2)
    let diff_vipla = Math.abs(v1 - v2);

    // ishtkaal_pal = parse_ishtkaal_input(data["ishtkaal"])
    let ishtkaal_pal = parse_ishtkaal_input(data.ishtkaal);

    // combined = diff_vipla * ishtkaal_pal
    let combined = diff_vipla * ishtkaal_pal;

    // quotient = int(combined // 3600)
    let quotient = Math.trunc(
        Math.floor(combined / 3600)
    );

    // remainder = combined % 3600
    let remainder = combined % 3600;

    // if remainder > 1500: quotient += 1
    if (remainder > 1500) {
        quotient += 1;
    }

    // result_vipla = v2 + quotient
    let result_vipla = v2 + quotient;

    // r, a, k, v = from_vipla_to_rashi_units(result_vipla)
    let [r, a, k, v] =
        from_vipla_to_rashi_units(result_vipla);

    // return f"{r} rashi {a} ansh {k} kala {v} vipla"
    return r + " rashi " +
           a + " ansh " +
           k + " kala " +
           v + " vipla";
}


// ============================================================
// Internal validation — 3 test cases
// ============================================================

function runSelfTests() {

    const tests = [
        {
            t1: "1 15 30 20",
            t2: "3 10 45 50",
            ishtkaal: "2 30 15",

            // Python:
            // v1 = 1*108000 + 15*3600 + 30*60 + 20 = 163820
            // v2 = 3*108000 + 10*3600 + 45*60 + 50 = 362750
            // diff_vipla = 198930
            //
            // ishtkaal_pal = 2*60 + 30 + 15/60 = 150.25
            // combined = 198930 * 150.25 = 29889232.5
            //
            // quotient = int(29889232.5 // 3600)
            //          = int(8302.564583...)
            //          = 8302
            //
            // remainder = 29889232.5 % 3600
            //           = 2032.5
            //
            // 2032.5 > 1500 → quotient = 8303
            //
            // result_vipla = 362750 + 8303 = 371053
            //
            // from_vipla:
            // kala = 6184
            // vipla = 13
            // ansh = 103
            // kala = 4
            // rashi = 3
            // ansh = 13
            //
            // → 3 rashi 13 ansh 4 kala 13 vipla
        },

        {
            t1: "0 0 0 0",
            t2: "0 0 0 0",
            ishtkaal: "60",

            // diff_vipla = 0
            // combined = 0
            // quotient = 0
            // remainder = 0
            //
            // result_vipla = 0
            //
            // → 0 rashi 0 ansh 0 kala 0 vipla
        },

        {
            t1: "6 0 0 0",
            t2: "0 0 0 0",
            ishtkaal: "1 0 0",

            // v1 = 648000
            // v2 = 0
            // diff = 648000
            //
            // ishtkaal_pal = 60
            // combined = 648000 * 60 = 38880000
            //
            // quotient = int(38880000 // 3600)
            //          = 10800
            //
            // remainder = 0
            //
            // 0 > 1500? No
            //
            // result_vipla = 0 + 10800 = 10800
            //
            // kala = 180
            // vipla = 0
            // ansh = 3
            // kala = 0
            // rashi = 0
            // ansh = 3
            //
            // → 0 rashi 3 ansh 0 kala 0 vipla
        }
    ];


    const expected = [
        "3 rashi 13 ansh 4 kala 13 vipla",
        "0 rashi 0 ansh 0 kala 0 vipla",
        "0 rashi 3 ansh 0 kala 0 vipla"
    ];


    let allPassed = true;

    for (let i = 0; i < tests.length; i++) {

        let result = calculate(tests[i]);

        if (result !== expected[i]) {

            console.error(
                "TEST " +
                (i + 1) +
                " FAILED: got '" +
                result +
                "', expected '" +
                expected[i] +
                "'"
            );

            allPassed = false;

        } else {

            console.log(
                "TEST " +
                (i + 1) +
                " PASSED: " +
                result
            );
        }
    }

    return allPassed;
}
