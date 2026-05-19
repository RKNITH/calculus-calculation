from flask import Flask, request, jsonify
from flask_cors import CORS
import sympy as sp
from sympy import (
    symbols, limit, diff, integrate, dsolve, Function,
    laplace_transform, inverse_laplace_transform,
    oo, sin, cos, tan, exp, log, sqrt, pi, E,
    Rational, simplify, latex, parse_expr, Symbol,
    ode_order, classify_ode, pdsolve, Eq,
    series, factorial, gamma, beta, erf,
    fourier_transform, inverse_fourier_transform
)
from sympy.parsing.sympy_parser import (
    parse_expr, standard_transformations,
    implicit_multiplication_application, convert_xor
)
import traceback
import re

app = Flask(__name__)
CORS(app)

# Transformations for parsing
transformations = (
    standard_transformations +
    (implicit_multiplication_application, convert_xor)
)

SAFE_LOCALS = {
    'x': symbols('x'), 'y': symbols('y'), 't': symbols('t'),
    's': symbols('s'), 'n': symbols('n'), 'a': symbols('a'),
    'b': symbols('b'), 'c': symbols('c'), 'k': symbols('k'),
    'z': symbols('z'),
    'sin': sp.sin, 'cos': sp.cos, 'tan': sp.tan,
    'cot': sp.cot, 'sec': sp.sec, 'csc': sp.csc,
    'asin': sp.asin, 'acos': sp.acos, 'atan': sp.atan,
    'sinh': sp.sinh, 'cosh': sp.cosh, 'tanh': sp.tanh,
    'exp': sp.exp, 'log': sp.log, 'ln': sp.log,
    'sqrt': sp.sqrt, 'Abs': sp.Abs, 'abs': sp.Abs,
    'pi': sp.pi, 'E': sp.E, 'oo': sp.oo, 'inf': sp.oo,
    'factorial': sp.factorial, 'gamma': sp.gamma,
    'erf': sp.erf, 'Rational': sp.Rational,
}

def parse_expression(expr_str, extra_locals=None):
    """Safely parse a mathematical expression string."""
    local_dict = dict(SAFE_LOCALS)
    if extra_locals:
        local_dict.update(extra_locals)
    cleaned = expr_str.strip()
    return parse_expr(cleaned, local_dict=local_dict, transformations=transformations)

def format_result(result):
    """Format sympy result to dict with latex and string."""
    try:
        simplified = simplify(result)
        return {
            'result': str(simplified),
            'latex': latex(simplified),
            'original': str(result)
        }
    except Exception:
        return {
            'result': str(result),
            'latex': latex(result),
            'original': str(result)
        }

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'message': 'Calculus Engine Running'})


@app.route('/api/limit', methods=['POST'])
def compute_limit():
    """Compute limit of an expression."""
    try:
        data = request.json
        expr_str = data.get('expression', '')
        var_str = data.get('variable', 'x')
        point_str = data.get('point', '0')
        direction = data.get('direction', '+-')  # '+', '-', or '+-'

        var = symbols(var_str)
        local = {var_str: var}
        expr = parse_expression(expr_str, local)

        point_map = {'oo': oo, 'inf': oo, '-oo': -oo, '-inf': -oo,
                     'pi': pi, 'e': E}
        if point_str in point_map:
            point = point_map[point_str]
        else:
            point = parse_expression(point_str, local)

        dir_map = {'+': '+', '-': '-', '+-': '+-'}
        dir_sym = dir_map.get(direction, '+-')

        if dir_sym == '+-':
            result = limit(expr, var, point)
        else:
            result = limit(expr, var, point, dir_sym)

        return jsonify({
            'success': True,
            **format_result(result),
            'steps': [
                f'Expression: {expr_str}',
                f'Variable: {var_str} → {point_str}',
                f'Direction: {direction}',
                f'Result: {str(simplify(result))}'
            ]
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e), 'trace': traceback.format_exc()}), 400


@app.route('/api/differentiate', methods=['POST'])
def compute_differentiation():
    """Compute derivative of an expression."""
    try:
        data = request.json
        expr_str = data.get('expression', '')
        var_str = data.get('variable', 'x')
        order = int(data.get('order', 1))

        var = symbols(var_str)
        expr = parse_expression(expr_str, {var_str: var})

        result = diff(expr, var, order)
        simplified = simplify(result)

        steps = [f'f({var_str}) = {expr_str}']
        temp = expr
        for i in range(1, order + 1):
            temp = diff(temp, var)
            prime = "'" * i
            steps.append(f"f{prime}({var_str}) = {str(simplify(temp))}")
        return jsonify({
            'success': True,
            **format_result(result),
            'steps': steps
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e), 'trace': traceback.format_exc()}), 400


@app.route('/api/integrate', methods=['POST'])
def compute_integration():
    """Compute indefinite integral."""
    try:
        data = request.json
        expr_str = data.get('expression', '')
        var_str = data.get('variable', 'x')

        var = symbols(var_str)
        expr = parse_expression(expr_str, {var_str: var})

        result = integrate(expr, var)

        return jsonify({
            'success': True,
            **format_result(result),
            'steps': [
                f'∫ {expr_str} d{var_str}',
                f'= {str(simplify(result))} + C'
            ]
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e), 'trace': traceback.format_exc()}), 400


@app.route('/api/definite-integrate', methods=['POST'])
def compute_definite_integration():
    """Compute definite integral."""
    try:
        data = request.json
        expr_str = data.get('expression', '')
        var_str = data.get('variable', 'x')
        lower_str = data.get('lower', '0')
        upper_str = data.get('upper', '1')

        var = symbols(var_str)
        local = {var_str: var}
        expr = parse_expression(expr_str, local)

        bound_map = {'oo': oo, 'inf': oo, '-oo': -oo, '-inf': -oo, 'pi': pi}
        lower = bound_map.get(lower_str, parse_expression(lower_str, local))
        upper = bound_map.get(upper_str, parse_expression(upper_str, local))

        result = integrate(expr, (var, lower, upper))
        simplified = simplify(result)

        # Try numerical evaluation
        try:
            numerical = float(simplified.evalf())
            num_str = f'≈ {numerical:.6f}'
        except Exception:
            num_str = None

        antideriv = integrate(expr, var)
        steps = [
            f'∫[{lower_str} to {upper_str}] {expr_str} d{var_str}',
            f'Antiderivative F({var_str}) = {str(simplify(antideriv))} + C',
            f'= F({upper_str}) - F({lower_str})',
            f'= {str(simplified)}'
        ]
        if num_str:
            steps.append(num_str)

        response = {'success': True, **format_result(result), 'steps': steps}
        if num_str:
            response['numerical'] = num_str
        return jsonify(response)
    except Exception as e:
        return jsonify({'success': False, 'error': str(e), 'trace': traceback.format_exc()}), 400


@app.route('/api/ode', methods=['POST'])
def compute_ode():
    """Solve ordinary differential equation."""
    try:
        data = request.json
        ode_str = data.get('equation', '')
        func_str = data.get('function', 'y')
        var_str = data.get('variable', 'x')
        ics_data = data.get('initial_conditions', {})

        var = symbols(var_str)
        f = Function(func_str)

        # Replace common patterns
        eq_str = ode_str.replace("y''", f"f({var_str}).diff({var_str},{var_str})")
        eq_str = eq_str.replace("y'", f"f({var_str}).diff({var_str})")
        eq_str = eq_str.replace("y", f"f({var_str})")

        local_dict = {
            var_str: var, 'f': f,
            f'f({var_str})': f(var),
            **SAFE_LOCALS
        }

        # Parse as equation (LHS = RHS or just expression = 0)
        if '=' in eq_str:
            parts = eq_str.split('=', 1)
            lhs = parse_expr(parts[0].strip(), local_dict=local_dict, transformations=transformations)
            rhs = parse_expr(parts[1].strip(), local_dict=local_dict, transformations=transformations)
            ode_eq = Eq(lhs, rhs)
        else:
            lhs = parse_expr(eq_str.strip(), local_dict=local_dict, transformations=transformations)
            ode_eq = Eq(lhs, 0)

        # Classify
        try:
            classification = classify_ode(ode_eq, f(var))
            class_str = ', '.join(classification[:3]) if classification else 'unknown'
        except Exception:
            class_str = 'unknown'

        # Solve with initial conditions
        ics = {}
        for k, v in ics_data.items():
            ics[f(symbols(k))] = v

        solution = dsolve(ode_eq, f(var), ics=ics if ics else None)

        return jsonify({
            'success': True,
            **format_result(solution),
            'classification': class_str,
            'steps': [
                f'ODE: {ode_str}',
                f'Classification: {class_str}',
                f'Solution: {str(solution)}'
            ]
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e), 'trace': traceback.format_exc()}), 400


@app.route('/api/pde', methods=['POST'])
def compute_pde():
    """Solve partial differential equation (basic cases)."""
    try:
        data = request.json
        pde_str = data.get('equation', '')

        x, y, t = symbols('x y t')
        f = Function('f')
        u = Function('u')

        local_dict = {
            'x': x, 'y': y, 't': t,
            'f': f, 'u': u,
            'f(x,y)': f(x, y),
            'u(x,t)': u(x, t),
            **SAFE_LOCALS
        }

        # Build equation
        eq_str = pde_str
        if '=' in eq_str:
            parts = eq_str.split('=', 1)
            lhs = parse_expr(parts[0].strip(), local_dict=local_dict, transformations=transformations)
            rhs = parse_expr(parts[1].strip(), local_dict=local_dict, transformations=transformations)
            pde_eq = Eq(lhs, rhs)
        else:
            lhs = parse_expr(eq_str.strip(), local_dict=local_dict, transformations=transformations)
            pde_eq = Eq(lhs, 0)

        try:
            solution = pdsolve(pde_eq)
            sol_str = str(solution)
            sol_latex = latex(solution)
        except Exception as inner_e:
            sol_str = f'Analytical solution requires boundary conditions. Equation parsed: {str(pde_eq)}'
            sol_latex = latex(pde_eq)

        return jsonify({
            'success': True,
            'result': sol_str,
            'latex': sol_latex,
            'steps': [
                f'PDE: {pde_str}',
                f'Solution: {sol_str}'
            ]
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e), 'trace': traceback.format_exc()}), 400


@app.route('/api/laplace', methods=['POST'])
def compute_laplace():
    """Compute Laplace transform."""
    try:
        data = request.json
        expr_str = data.get('expression', '')
        var_str = data.get('variable', 't')
        transform_var = data.get('transform_variable', 's')

        t_var = symbols(var_str, positive=True)
        s_var = symbols(transform_var)

        local = {var_str: t_var, transform_var: s_var, **SAFE_LOCALS}
        expr = parse_expression(expr_str, local)

        result, plane, _ = laplace_transform(expr, t_var, s_var)
        simplified = simplify(result)

        return jsonify({
            'success': True,
            **format_result(simplified),
            'region_of_convergence': str(plane),
            'steps': [
                f'f({var_str}) = {expr_str}',
                f'L{{f({var_str})}} = ∫₀^∞ f({var_str})e^(-{transform_var}{var_str}) d{var_str}',
                f'F({transform_var}) = {str(simplified)}',
                f'Region of convergence: Re({transform_var}) > {str(plane)}'
            ]
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e), 'trace': traceback.format_exc()}), 400


@app.route('/api/inverse-laplace', methods=['POST'])
def compute_inverse_laplace():
    """Compute inverse Laplace transform."""
    try:
        data = request.json
        expr_str = data.get('expression', '')
        var_str = data.get('variable', 's')
        transform_var = data.get('transform_variable', 't')

        s_var = symbols(var_str)
        t_var = symbols(transform_var, positive=True)

        local = {var_str: s_var, transform_var: t_var, **SAFE_LOCALS}
        expr = parse_expression(expr_str, local)

        result = inverse_laplace_transform(expr, s_var, t_var)
        simplified = simplify(result)

        return jsonify({
            'success': True,
            **format_result(simplified),
            'steps': [
                f'F({var_str}) = {expr_str}',
                f'L⁻¹{{F({var_str})}} = f({transform_var})',
                f'f({transform_var}) = {str(simplified)}'
            ]
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e), 'trace': traceback.format_exc()}), 400


@app.route('/api/series', methods=['POST'])
def compute_series():
    """Compute Taylor/Maclaurin series expansion."""
    try:
        data = request.json
        expr_str = data.get('expression', '')
        var_str = data.get('variable', 'x')
        point_str = data.get('point', '0')
        order = int(data.get('order', 6))

        var = symbols(var_str)
        local = {var_str: var, **SAFE_LOCALS}
        expr = parse_expression(expr_str, local)
        point = parse_expression(point_str, local)

        result = series(expr, var, point, order)

        return jsonify({
            'success': True,
            **format_result(result),
            'steps': [
                f'f({var_str}) = {expr_str}',
                f'Expanding around {var_str} = {point_str} up to order {order}',
                f'Series = {str(result)}'
            ]
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e), 'trace': traceback.format_exc()}), 400


@app.route('/api/simplify', methods=['POST'])
def compute_simplify():
    """Simplify an expression."""
    try:
        data = request.json
        expr_str = data.get('expression', '')
        expr = parse_expression(expr_str)
        result = simplify(expr)

        return jsonify({
            'success': True,
            **format_result(result),
            'steps': [f'Input: {expr_str}', f'Simplified: {str(result)}']
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400


if __name__ == '__main__':
    app.run(debug=True, port=5000)
