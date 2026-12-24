<!-- 원문: https://hypothesis.readthedocs.io/en/latest/glossary.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 용어집

## 사용자 용어집

공개 API에 포함되는 용어입니다.

**명시적 예제(explicit example)**
  [`@example`](reference/api.md#hypothesis.example "hypothesis.example")에서 온 [테스트 케이스](#term-test-case).

  ```python
  @example(42)
  def f(n):
      pass
  ```

  여기서 `42`가 명시적 예제입니다.

  명시적 예제는 항상 [`Phase.explicit`](reference/api.md#hypothesis.Phase.explicit "hypothesis.Phase.explicit") 단계에서 실행됩니다. Hypothesis가 생성한 테스트 케이스와 달리, Hypothesis는 명시적 예제를 축소하지 않습니다.

**실패하는 테스트 케이스(failing test case)**
  대개 예외를 발생시켜 테스트를 실패하게 하는 [테스트 케이스](#term-test-case).

**최소 실패 테스트 케이스(minimal failing test case)**
  Hypothesis가 완전히 축소(최소화)한 [실패하는 테스트 케이스](#term-failing-test-case). Hypothesis는 테스트가 끝날 때 사용자에게 최소 실패 테스트 케이스만 보고합니다.

  ```python
  @given(st.integers())
  def f(n):
      print("called with", n)
      assert n < 10
  ```

  ```text
  called with 0
  called with 921
  called with 212
  ...
  called with 10
  ...
  Failing test case: f(
      n=10,
  )
  ```

  여기서 `921`, `212`, `10`은 각각 실패하는 테스트 케이스입니다. `10`이 최소 실패 테스트 케이스입니다.

**테스트 케이스(test case)**
  Hypothesis가 생성해 테스트 함수에 전달하는 입력.

  ```python
  @given(st.integers())
  def f(n):
      print("called with", n)
      assume(n >= 0)
  ```

  ```text
  called with 0
  called with 18588
  called with 672780074
  called with -32616
  ...
  ```

  여기서 처음 네 테스트 케이스는 `0`, `18588`, `672780074`, `-32616`입니다.

  “테스트 케이스”는 테스트 함수에서 입력을 실행한 결과를 가리키기도 합니다. 위에서 “테스트 케이스 `-32616`이 [`assume()`](reference/api.md#hypothesis.assume "hypothesis.assume")에 실패했다”고 말하면 그 실행 전체를 가리키는 것입니다.

## 개발자 용어집

개발자 API에 포함되는 용어입니다. 개발자 API는 고급 사용자, 연구자, Hypothesis를 기반으로 개발하는 사람을 위한 것입니다.

**선택 시퀀스(choice sequence)**
  [테스트 케이스](#term-test-case)에 대응하는 기본 값의 내부 시퀀스. 개념적으로 선택 시퀀스는 전략에서 값을 생성하는 과정에서 이루어진 무작위 선택의 시퀀스입니다. 각 테스트 케이스는 내부적으로 선택 시퀀스로 표현됩니다.

  정확한 표현은 구현 세부 사항이며 전략에 따라 다릅니다. 예를 들어 [`booleans()`](reference/strategies.md#hypothesis.strategies.booleans "hypothesis.strategies.booleans")의 값 `True`는 선택 시퀀스 `[True]`로 표현되고, `st.lists(st.integers())`의 값 `[2, 42]`는 선택 시퀀스 `[True, 2, True, 42, False]`로 표현됩니다.

  현재 선택 시퀀스는 불리언, 정수, 부동소수점 수, 문자열, 바이트열로 구성됩니다.
