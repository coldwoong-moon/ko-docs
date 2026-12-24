<!-- 원문: https://networkx.org/documentation/stable/auto_examples/algorithms/plot_circuits.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 회로

불리언 회로를 동등한 불리언 식으로 변환합니다.

최악의 경우 불리언 회로는 동등한 식보다 지수적으로 더 표현력이 클 수 있습니다. 회로는 부분 회로를 여러 번 재사용할 수 있지만 식은 부분 식을 두 번 이상 재사용할 수 없기 때문입니다. 따라서 회로가 크면 이런 방식으로 불리언 회로에서 불리언 식을 만드는 것이 불가능할 수 있습니다.

```Python
import matplotlib.pyplot as plt
import networkx as nx

def circuit_to_formula(circuit):
    # Convert the circuit to an equivalent formula.
    formula = nx.dag_to_branching(circuit)
    # Transfer the operator or variable labels for each node from the
    # circuit to the formula.
    for v in formula:
        source = formula.nodes[v]["source"]
        formula.nodes[v]["label"] = circuit.nodes[source]["label"]
    return formula

def formula_to_string(formula):
    def _to_string(formula, root):
        # If there are no children, this is a variable node.
        label = formula.nodes[root]["label"]
        if not formula[root]:
            return label
        # Otherwise, this is an operator.
        children = formula[root]
        # If one child, the label must be a NOT operator.
        if len(children) == 1:
            child = nx.utils.arbitrary_element(children)
            return f"{label}({_to_string(formula, child)})"
        # NB "left" and "right" here are a little misleading: there is
        # no order on the children of a node. That's okay because the
        # Boolean AND and OR operators are symmetric. It just means that
        # the order of the operands cannot be predicted and hence the
        # function does not necessarily behave the same way on every
        # invocation.
        left, right = formula[root]
        left_subformula = _to_string(formula, left)
        right_subformula = _to_string(formula, right)
        return f"({left_subformula} {label} {right_subformula})"

    root = next(v for v, d in formula.in_degree() if d == 0)
    return _to_string(formula, root)
```

## 예제 불리언 회로를 만듭니다.

이 회로는 출력에 ∧ 하나가 있고 다음 층에 ∨ 두 개가 있습니다. 세 번째 층에는 왼쪽 ∨에 나타나는 변수 x, 왼쪽과 오른쪽 ∨에 모두 나타나는 변수 y, 그리고 네 번째 층의 유일한 노드로 나타나는 변수 z에 대한 부정이 있습니다.

```Python
circuit = nx.DiGraph()
# Layer 0
circuit.add_node(0, label="∧", layer=0)
# Layer 1
circuit.add_node(1, label="∨", layer=1)
circuit.add_node(2, label="∨", layer=1)
circuit.add_edge(0, 1)
circuit.add_edge(0, 2)
# Layer 2
circuit.add_node(3, label="x", layer=2)
circuit.add_node(4, label="y", layer=2)
circuit.add_node(5, label="¬", layer=2)
circuit.add_edge(1, 3)
circuit.add_edge(1, 4)
circuit.add_edge(2, 4)
circuit.add_edge(2, 5)
# Layer 3
circuit.add_node(6, label="z", layer=3)
circuit.add_edge(5, 6)
# Convert the circuit to an equivalent formula.
formula = circuit_to_formula(circuit)
print(formula_to_string(formula))

labels = nx.get_node_attributes(circuit, "label")
options = {
    "node_size": 600,
    "alpha": 0.5,
    "node_color": "blue",
    "labels": labels,
    "font_size": 22,
}
plt.figure(figsize=(8, 8))
pos = nx.multipartite_layout(circuit, subset_key="layer")
nx.draw_networkx(circuit, pos, **options)
plt.title(formula_to_string(formula))
plt.axis("equal")
plt.show()
```

![((x ∨ y) ∧ (y ∨ ¬(z)))](../../../../networkx/_images/sphx_glr_plot_circuits_001.png.webp)

```text
((x ∨ y) ∧ (y ∨ ¬(z)))
```
