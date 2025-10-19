from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

def solve_n_queens(n):
    """Return all N-Queens solutions as lists of column indices"""
    solutions = []
    cols = set()
    pos_diag = set()  # row + col
    neg_diag = set()  # row - col
    board = [-1] * n

    def backtrack(row):
        if row == n:
            solutions.append(board.copy())
            return
        for col in range(n):
            if col in cols or (row + col) in pos_diag or (row - col) in neg_diag:
                continue
            cols.add(col)
            pos_diag.add(row + col)
            neg_diag.add(row - col)
            board[row] = col
            backtrack(row + 1)
            cols.remove(col)
            pos_diag.remove(row + col)
            neg_diag.remove(row - col)
            board[row] = -1

    backtrack(0)
    return solutions

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/solve', methods=['POST'])
def solve():
    data = request.get_json() or {}
    n = int(data.get('n', 8))
    if not 1 <= n <= 14:
        return jsonify({"error": "n must be between 1 and 14"}), 400
    sols = solve_n_queens(n)
    return jsonify({"n": n, "count": len(sols), "solutions": sols})

if __name__ == "__main__":
    import os
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)))
