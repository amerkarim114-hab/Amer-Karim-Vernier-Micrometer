// Vernier caliper and micrometer readings in Java, the same modes and formulas as lib.js.
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;

public final class Vernier {

    private static final double EPSILON = 1e-9;

    private static final class InputError extends Exception {
        InputError(String code) {
            super(code);
        }
    }

    private static double roundHalfAway(double value) {
        return Math.copySign(Math.floor(Math.abs(value) + 0.5), value);
    }

    private static boolean allowedDivisions(double divisions) {
        return divisions == 10 || divisions == 20 || divisions == 50;
    }

    private static double leastCount(double divisions) throws InputError {
        if (!allowedDivisions(divisions)) {
            throw new InputError("BAD_DIVISIONS");
        }
        return 1 / divisions;
    }

    private static double[] vernier(double mainMm, double division, double divisions, double zeroError)
            throws InputError {
        double count = leastCount(divisions);
        if (mainMm < 0 || division < 0 || division > divisions) {
            throw new InputError("INVALID_INPUT");
        }
        double vernierPart = division * count;
        double raw = mainMm + vernierPart;
        return new double[] {count, vernierPart, raw, raw - zeroError};
    }

    private static double[] micrometer(double sleeveMm, double thimble, double zeroError) throws InputError {
        if (sleeveMm < 0 || thimble < 0 || thimble > 50) {
            throw new InputError("INVALID_INPUT");
        }
        double thimblePart = thimble * 0.01;
        double raw = sleeveMm + thimblePart;
        return new double[] {thimblePart, raw, raw - zeroError};
    }

    private static double[] fromValue(double valueMm, double divisions) throws InputError {
        double count = leastCount(divisions);
        if (valueMm < 0) {
            throw new InputError("INVALID_INPUT");
        }
        double main = Math.floor(valueMm + EPSILON);
        double division = roundHalfAway((valueMm - main) / count);
        if (division >= divisions) {
            main += 1;
            division = 0;
        }
        return new double[] {main, division, main + division * count};
    }

    private static double[] zeroErrorInfo(double readingAtZero, double divisions) throws InputError {
        double count = leastCount(divisions);
        return new double[] {-readingAtZero, roundHalfAway(readingAtZero / count)};
    }

    private static double[] calculate(String mode, double[] values) throws InputError {
        if (mode.equals("vernier")) {
            if (values.length != 4) {
                throw new InputError("INVALID_INPUT");
            }
            return vernier(values[0], values[1], values[2], values[3]);
        }
        if (mode.equals("micro")) {
            if (values.length != 3) {
                throw new InputError("INVALID_INPUT");
            }
            return micrometer(values[0], values[1], values[2]);
        }
        if (mode.equals("fromvalue")) {
            if (values.length != 2) {
                throw new InputError("INVALID_INPUT");
            }
            return fromValue(values[0], values[1]);
        }
        if (mode.equals("zero")) {
            if (values.length != 2) {
                throw new InputError("INVALID_INPUT");
            }
            return zeroErrorInfo(values[0], values[1]);
        }
        throw new InputError("UNKNOWN_MODE");
    }

    public static void main(String[] args) throws IOException {
        BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder output = new StringBuilder();
        String line;
        while ((line = reader.readLine()) != null) {
            String trimmed = line.trim();
            if (trimmed.isEmpty()) {
                continue;
            }
            String[] parts = trimmed.split("\\s+");
            List<Double> values = new ArrayList<>();
            boolean bad = false;
            for (int i = 1; i < parts.length; i++) {
                try {
                    values.add(Double.parseDouble(parts[i]));
                } catch (NumberFormatException error) {
                    bad = true;
                    values.add(Double.NaN);
                }
            }
            try {
                if (bad) {
                    throw new InputError("INVALID_INPUT");
                }
                double[] numbers = new double[values.size()];
                for (int i = 0; i < numbers.length; i++) {
                    numbers[i] = values.get(i);
                    if (!Double.isFinite(numbers[i])) {
                        throw new InputError("INVALID_INPUT");
                    }
                }
                double[] results = calculate(parts[0], numbers);
                output.append("OK");
                for (double value : results) {
                    output.append(' ').append(Double.toString(value));
                }
                output.append('\n');
            } catch (InputError error) {
                output.append("ERROR ").append(error.getMessage()).append('\n');
            }
        }
        System.out.print(output);
    }
}
