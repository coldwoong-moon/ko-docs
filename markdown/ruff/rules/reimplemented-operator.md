<!-- 원문: https://docs.astral.sh/ruff/rules/reimplemented-operator/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# reimplemented-operator (FURB118)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.1.9">v0.1.9</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27reimplemented-operator%27%20OR%20FURB118)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Freimplemented_operator.rs#L72" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`operator` 모듈의 함수로 바꿀 수 있는 람다 표현식과 함수 정의를 검사합니다.

## 왜 나쁜가요?

`operator` 모듈은 해당 연산자와 같은 기능을 구현하는 함수를 제공합니다. 예를 들어 `operator.add`는 대개 `lambda x, y: x + y`와 동등합니다. `operator` 모듈의 함수를 사용하면 더 간결하고 코드의 의도를 더 명확하게 전달합니다.

## 예제

```python
import functools

nums = [1, 2, 3]
total = functools.reduce(lambda x, y: x + y, nums)
```

다음과 같이 고칩니다.

```python
import functools
import operator

nums = [1, 2, 3]
total = functools.reduce(operator.add, nums)
```

## 수정 안전성

이 규칙이 제공하는 수정은 항상 안전하지 않은 것으로 표시됩니다. 수정에 따른 변경이 코드를 망가뜨리는 일은 드물지만, `operator` 모듈의 함수는 두 가지 면에서 사용자 정의 함수와 다릅니다. Ruff가 이 규칙의 진단을 내보내는 특정 상황에서 이러한 차이가 문제가 되는지 감지하는 것은 간단하지 않습니다.

첫 번째 차이는 `operator` 함수는 키워드 인수로 호출할 수 없지만 대부분의 사용자 정의 함수는 가능하다는 점입니다. `add` 함수가 `add = lambda x, y: x + y`로 정의되어 있을 때 이 함수를 `operator.add`로 바꾸면, 나중에 `add(x=1, y=2)`처럼 키워드 인수로 함수를 호출할 때 `TypeError`가 발생합니다.

두 번째 차이는 사용자 정의 함수는 [디스크립터][descriptors]이지만 `operator` 모듈에 정의된 함수는 그렇지 않다는 점입니다. 실질적으로 이는 클래스 본문에서 함수를 정의하는 것(`def` 문을 사용하거나 `lambda` 함수를 변수에 대입하는 것)이 해당 클래스에 인스턴스 메서드를 정의하는 유효한 방법이라는 뜻입니다. 클래스가 만들어진 뒤 사용자 정의 함수를 클래스에 몽키패치해도 같은 효과가 있습니다. `operator` 함수는 그렇지 않습니다. 클래스 본문에서 `operator` 함수를 변수에 대입하거나 클래스에 몽키패치해도 유효한 인스턴스 메서드가 만들어지지 않습니다. Ruff는 클래스 본문의 함수 정의에 대해서는 이 규칙의 진단을 내보내지 않습니다. 그러나 클래스가 생성된 뒤 사용자 정의 함수를 클래스에 몽키패치하는 경우에 이 진단을 내보내지 않을 만큼 정교한 타입 추론은 아직 갖추고 있지 않습니다.

[descriptors]: https://docs.python.org/3/howto/descriptor.html
