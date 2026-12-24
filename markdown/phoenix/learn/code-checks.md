<!-- 원문: https://arize.com/docs/phoenix/learn/code-checks | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 작업과 결과를 확인하는 검사 작성하기

Wonder Toys가 요청한 주문을 저장했는지 확인하고, 평가자가 실수를 잡아내는지 테스트합니다.

지금까지는 에이전트의 답변이 사용자의 요구 사항을 충족하는지 검토했습니다. 이제 주문하기나 레코드 업데이트 같은 작업의 결과를 확인합니다. 애플리케이션이 사용자가 요청한 변경을 저장했나요?

[평가할 대상 선택하기](choose-evals.md)에서 **코드 평가자**, 즉 정의한 규칙으로 결과를 확인하는 함수를 소개했습니다. 예를 들어 다음을 확인할 수 있습니다.

- 답변이 유효한 JSON인지.
- 도구 호출에 필수 필드가 있는지.
- 모든 항목의 수량이 양수인지.
- 저장된 주문이 구매 도구에 보낸 장바구니와 일치하는지.

처음 3개의 검사에는 별도의 기대 답변이 필요하지 않습니다. 마지막 검사는 저장된 결과를 도구의 입력과 비교합니다.

여기서는 구매 검사를 만듭니다. **구매 도구가 받은 상품과 수량을 저장했는가?** 평가자가 실수를 잡아내는지 테스트한 다음, Phoenix에서 결과를 살펴봅니다.

[다이어그램: ordered_items_match가 저장된 주문을 확인된 장바구니와 비교하는 방식](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/order-match-check.html?theme=light&layout=wide&v=f8bd9e7f07f18878)

## 시작하기 전에

[첫 에이전트 실행 기록하기](capture-first-run.md)에서 복제한 Wonder Toys 저장소(`project-rosetta-stone`)를 이어서 사용하세요. 다음이 필요합니다.

- **실습 파일:** 저장소 루트의 [`academy/evaluations/`](https://github.com/Arize-ai/project-rosetta-stone/tree/main/academy/evaluations).
- **Python:** 버전 3.11과 설치된 `uv`.
- **Phoenix:** 4단계를 위해 계속 실행하세요.

## 1단계: 확인할 결과 정의하기

평가자를 작성하기 전에 에이전트의 작업에서 무엇을 올바른 결과로 볼지 결정하세요.

Wonder Toys 예에서는 쇼핑객이 Dinosaur Explorer Kit(`toy-051`) 1개를 확인했다고 가정합니다. 구매 도구는 그 장바구니를 받아 같은 상품과 수량을 저장해야 합니다.

이를 확인하기 위해 다음을 비교합니다.

- **저장되어야 하는 것(`expected`):** 구매 도구에 보낸 확인된 장바구니.
- **저장된 것(`output`):** 구매한 뒤 다시 읽은 주문.

주문은 4단계에서 스크립트가 합니다. 지금은 저장된 주문이 올바른 예를 살펴봅니다.

```python
confirmed_cart = [{"productId": "toy-051", "quantity": 1}]
expected = {"items": confirmed_cart}
output = {"order": {"items": [{"productId": "toy-051", "quantity": 1}]}}
```

저장된 항목은 `order` 안에 중첩되어 있습니다. `expected["items"]`를 `output["order"]["items"]`와 비교합니다. 둘 다 `toy-051` 1개를 담고 있으므로 이 예는 통과합니다.

여기서 `expected`는 구매 요청에서 옵니다. `order`와 `items` 필드는 이 실습에만 해당합니다. 다른 에이전트에서는 자신의 애플리케이션 필드를 사용하세요.

규칙은 다음과 같은 실수도 잡아내야 합니다.

| 저장된 결과 | 기대 레이블 | 이유 |
| --- | --- | --- |
| `toy-051` 1개 | `pass` | 상품과 수량이 확인된 장바구니와 일치합니다. |
| `toy-051` 2개 | `fail` | 상품은 일치하지만 수량이 잘못되었습니다. |
| 다른 상품이나 추가 상품 | `fail` | 저장된 항목이 확인된 장바구니와 다릅니다. |
| 주문 없음 | `fail` | 요청한 결과가 저장되지 않았습니다. |

## 2단계: 비교 작성하기

1단계의 규칙을 비교로 바꿉니다. **저장된 상품과 수량이 도구에 보낸 장바구니와 일치하는가?**

먼저 각 장바구니를 상품 ID와 총수량으로 나타냅니다. 쇼핑객이 키트 1개를 확인했는데 주문에 2개가 저장되었다면 다음을 비교합니다.

```python
wanted = {"toy-051": 1}
actual = {"toy-051": 2}
passed = actual == wanted  # False
```

수량이 다르므로 `actual == wanted`는 `False`를 반환합니다. 상품과 수량이 일치하면 `True`를 반환합니다.

[`academy/evaluations/order_checks.py`](https://github.com/Arize-ai/project-rosetta-stone/blob/main/academy/evaluations/order_checks.py)를 열고 `ordered_items_match`를 찾으세요. 이 파일에는 동작하는 평가자가 이미 들어 있으며, 비교 방식을 살펴볼 수 있도록 아래에 표시했습니다. 다시 붙여 넣을 필요는 없습니다.

헬퍼는 각 상품의 수량을 더합니다. 함수에서 `wanted`는 확인된 합계를, `actual`은 저장된 합계를 담습니다. 비교는 둘이 일치하는지 확인합니다.

```python
@create_evaluator(name="ordered_items_match", kind="code", direction="maximize")
def ordered_items_match(output: dict, expected: dict) -> Score:
    # A broken reference is an evaluation error, not a failed application run.
    wanted = item_quantities(expected["items"])
    order = output.get("order")
    if not isinstance(order, dict):
        passed, explanation = False, "No stored order was found."
    else:
        try:
            actual = item_quantities(order.get("items"))
            passed = actual == wanted
            explanation = (
                "The stored product IDs and quantities match the confirmed cart."
                if passed else f"Expected {dict(wanted)}; stored {dict(actual)}."
            )
        except ValueError as error:
            passed, explanation = False, f"Invalid stored order: {error}."
    return Score(
        name="ordered_items_match", label="pass" if passed else "fail",
        score=int(passed), explanation=explanation, kind="code", direction="maximize",
    )
```

함수는 Phoenix [`Score`](../evaluation/how-to-evals/code-evaluators.md)를 반환합니다.

- **일치:** 점수가 `1`인 `pass`.
- **불일치:** 점수가 `0`인 `fail`.
- **설명:** 주문이 통과하거나 실패한 이유.

3단계에서는 항목이 너무 적은 주문을 이 평가자가 잡아내는지 확인하는 테스트를 추가합니다.

## 3단계: 평가자 테스트하기

유용한 평가자는 올바른 결과를 받아들이고 실수를 거부해야 합니다. 구매 도구를 호출하기 전에 결과를 아는 예로 구현을 확인하세요.

제공된 테스트는 쇼핑객이 1개를 요청했을 때 키트 2개를 저장하면 실패하는지 이미 확인합니다. 반대의 경우를 테스트해 봅니다. 쇼핑객이 키트 2개를 요청했지만 1개만 저장됩니다. 이 경우도 실패해야 합니다.

[`academy/evaluations/tests/test_order_checks.py`](https://github.com/Arize-ai/project-rosetta-stone/blob/main/academy/evaluations/tests/test_order_checks.py)를 여세요. 이 실습을 위한 테스트가 들어 있습니다. 기존 테스트 아래에 다음 테스트를 추가하세요.

```python
def test_too_few_items_is_rejected():
    expected = {"items": [{"productId": "toy-051", "quantity": 2}]}
    output = {"order": {"items": [{"productId": "toy-051", "quantity": 1}]}}

    result = ordered_items_match.evaluate({"output": output, "expected": expected})[0]

    assert result.label == "fail"
    assert result.score == 0
```

이 테스트는 알려진 실수를 제공하고, 평가자를 호출하고, 그 결정을 확인합니다. 평가자가 잘못된 주문을 받아들이면 `assert` 줄이 테스트를 실패하게 합니다.

Wonder Toys 저장소 루트에서 다른 터미널을 열고 제공된 테스트와 함께 새 테스트를 실행하세요.

```bash
uv run --python 3.11 \
  --with-requirements phoenix/langchain-py/backend/requirements.txt \
  --with pytest python -m pytest academy/evaluations/tests/test_order_checks.py -q
```

제공된 테스트는 더 많은 케이스를 다룹니다.

- **잘못된 주문은 실패해야 합니다:** 잘못된 상품, 추가 항목, 유효하지 않은 수량, 누락된 주문은 거부되어야 합니다.
- **동등한 장바구니는 통과해야 합니다:** 키트 2개를 1줄에 나열한 주문은 키트 1개씩을 2줄에 나열한 주문과 일치해야 합니다.
- **유효하지 않은 기대는 오류를 일으켜야 합니다:** 기대 장바구니가 비어 있으면 평가 설정이 유효하지 않다는 뜻입니다. 평가자는 이를 실패한 구매로 기록해서는 안 됩니다.

새 테스트까지 포함하면 `12 passed`가 표시되어야 합니다. 테스트가 실패하면 기대 결과와 실제 결과를 규칙과 비교하세요.

확인된 장바구니가 키트 1개를 요청하는데 상품 ID만 확인하면, 키트 2개가 담긴 저장된 주문을 잘못 통과시키게 됩니다. 수량 테스트는 점수에 의존하기 전에 평가자의 그 실수를 잡아냅니다.

자신의 평가자에도 같은 패턴을 사용하세요. 올바르거나 잘못되었음을 아는 결과를 제공한 다음, 기대하는 결정을 단언하세요.

## 4단계: 저장된 주문에 검사 실행하기

평가자가 테스트를 통과하면 구매 도구가 저장한 결과를 확인합니다. 제공된 [`academy/evaluations/check_orders.py`](https://github.com/Arize-ai/project-rosetta-stone/blob/main/academy/evaluations/check_orders.py) 스크립트는 연습용으로 고정된 장바구니(`toy-051` 1개)를 제공합니다. 스크립트는 다음을 수행합니다.

- **주문하기:** 장바구니를 구매 도구로 보내고 그 장바구니를 `expected`로 보관합니다.
- **결과 읽기:** 반환된 주문 ID로 저장된 주문을 가져와 `output`으로 사용합니다.
- **평가자 실행하기:** 요청한 상품과 수량을 저장된 것과 비교합니다.

Phoenix를 계속 실행한 상태로 저장소 루트에서 스크립트를 실행하세요.

```bash
uv run --python 3.11 \
  --with-requirements phoenix/langchain-py/backend/requirements.txt \
  python -m academy.evaluations.check_orders --phoenix-url http://localhost:6006
```

Phoenix 주소가 예와 다르면 그 주소를 `--phoenix-url`에 사용하세요.

이 명령은 실습의 케이스를 평가합니다. 다른 구매에 대해서는 각 구매의 장바구니와 저장된 주문으로 평가자를 호출하세요.

스크립트는 의도적으로 변경한 예 2개도 확인하므로 다음 3개의 결과가 표시됩니다.

| 케이스 | 평가자가 받는 것 | 기대 레이블 |
| --- | --- | --- |
| `actual_order` | 구매 도구가 저장한 주문. | `pass` |
| `changed_quantity` | 키트가 2개가 되도록 변경한 사본. | `fail` |
| `missing_order` | 저장된 주문 없음. | `fail` |

마지막 2개의 케이스는 의도적으로 변경한 테스트 예이며 터미널 출력에만 나타납니다.

`changed_quantity`의 설명은 불일치를 알려 주어야 합니다.

```text
Expected {'toy-051': 1}; stored {'toy-051': 2}.
```

## 5단계: Phoenix에서 결과 살펴보기

스크립트는 실제 주문 검사를 Phoenix에 기록합니다. **wonder-toys → Traces**를 열고 **Purchase check**를 선택하세요. 루트 스팬에서 다음을 확인하세요.

- **Input**에는 쇼핑객이 확인한 항목이 표시됩니다.
- **Output**에는 저장된 주문이 표시됩니다.
- **Annotations**에서 **Table**을 선택하면 `ordered_items_match` 레이블, 점수, 설명을 읽을 수 있습니다.

![확인된 항목과 저장된 주문 위에, 점수 1의 pass 레이블과 설명이 있는 ordered_items_match CODE 주석이 표시된 Phoenix Purchase check 스팬](../../../phoenix/img/assets_images_phoenix-docs-images_learn_code-checks-order-check-2026-12.webp)

*CODE 주석은 저장된 장바구니가 요청과 일치하는지를 결과 설명과 함께 기록합니다.*

기록된 예와 마찬가지로 실제 주문에는 `pass` 주석이 있어야 합니다.

이 검사는 상품과 수량을 다룹니다. 구매를 완전히 검토하려면 쇼핑객의 동의, 배송 주소, 최종 응답도 필요합니다.

??? note "PXI에게 코드 평가자 검토 요청하기(선택 사항)"

    [PXI](../pxi.md#get-started)를 열고 헬퍼 함수를 포함한 `order_checks.py`의 내용을 붙여 넣으세요. 그런 다음 다음과 같이 요청하세요.

    ```text
    Review this evaluator for missing checks. Suggest test cases for incorrect orders, equivalent carts, and invalid inputs. Explain what each case checks. Keep the review brief. Only review the pasted code; don't create or change data.
    ```

    ![PXI가 유효하지 않은 저장된 주문과 잘못된 참조를 구분하면서 잘못된 주문, 동등한 장바구니, 유효하지 않은 입력에 대한 테스트를 제안합니다.](../../../phoenix/img/assets_images_phoenix-academy_academy-code-check-pxi-f1b2f8b5be71.png.webp)

    *붙여 넣은 평가자를 검토한 뒤 PXI가 제안한 테스트 케이스를 요약합니다.*

    PXI의 제안을 기존 테스트와 비교하세요. 유용한 케이스를 로컬에 추가한 다음 3단계의 테스트를 다시 실행하세요.

자신의 앱에 있는 작업에 대해 다음을 적어 보세요.

- **기대 결과:** 작업의 입력에서 얻은, 요청한 변경.
- **실제 결과:** 저장된 결과를 읽을 위치.
- **실패 케이스:** 평가자가 거부해야 하는 잘못된 결과.

구매 검사는 상품 ID와 수량을 직접 비교합니다. 원래의 예산 검사에서는 장난감이 어떻게 설명되는지도 해석해야 합니다. 추천한 것인가요, 아니면 제외하기 위해 언급했을 뿐인가요? [LLM 심사자 작성하고 검증하기](llm-judge.md)에서는 그 검사를 만들고 심사자의 결정을 직접 한 검토와 비교합니다.
