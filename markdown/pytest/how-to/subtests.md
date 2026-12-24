<!-- 원문: https://docs.pytest.org/en/stable/how-to/subtests.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 서브테스트를 사용하는 방법

버전 9.0에 추가.

참고

이 기능은 실험적입니다. 동작, 특히 실패를 보고하는 방식은 향후 릴리스에서 바뀔 수 있습니다. 하지만 핵심 기능과 사용법은 안정적인 것으로 간주합니다.

pytest를 사용하면 일반 테스트 안에서 assertion을 묶을 수 있으며, 이를 *서브테스트(subtest)*라고 합니다.

서브테스트는 매개변수화의 대안이며, 수집 시점에 정확한 매개변수화 값을 알 수 없을 때 특히 유용합니다.

```python
# content of test_subtest.py

def test(subtests):
    for i in range(5):
        with subtests.test(msg="custom message", i=i):
            assert i % 2 == 0
```

각 assertion 실패나 오류는 컨텍스트 관리자가 잡아 개별적으로 보고합니다.

```text
$ pytest -q test_subtest.py
uuuuuF                                                               [100%]
================================= FAILURES =================================
_______________________ test [custom message] (i=1) ________________________

subtests = <_pytest.subtests.Subtests object at 0xdeadbeef0001>

    def test(subtests):
        for i in range(5):
            with subtests.test(msg="custom message", i=i):
>               assert i % 2 == 0
E               assert (1 % 2) == 0

test_subtest.py:6: AssertionError
_______________________ test [custom message] (i=3) ________________________

subtests = <_pytest.subtests.Subtests object at 0xdeadbeef0001>

    def test(subtests):
        for i in range(5):
            with subtests.test(msg="custom message", i=i):
>               assert i % 2 == 0
E               assert (3 % 2) == 0

test_subtest.py:6: AssertionError
___________________________________ test ___________________________________
contains 2 failed subtests
========================= short test summary info ==========================
SUBFAILED[custom message] (i=1) test_subtest.py::test - assert (1 % 2) == 0
SUBFAILED[custom message] (i=3) test_subtest.py::test - assert (3 % 2) == 0
FAILED test_subtest.py::test - contains 2 failed subtests
3 failed, 3 subtests passed in 0.12s
```

위 출력에서 다음을 볼 수 있습니다.

- 간결한 진행 상황 출력에서는 통과한 서브테스트와 실패한 서브테스트 모두에 `u`를 사용합니다. 실패한 각 서브테스트는 짧은 테스트 요약을 참고하세요.
- 서브테스트 실패는 `SUBFAILED`로 보고됩니다.
- 서브테스트가 먼저 보고되고 “최상위” 테스트는 마지막에 따로 보고됩니다.

같은 테스트에서 `subtests`를 여러 번 사용할 수 있으며, `subtests.test` 블록 밖의 일반 assertion과 섞어 쓸 수도 있습니다.

```python
def test(subtests):
    for i in range(5):
        with subtests.test("stage 1", i=i):
            assert i % 2 == 0

    assert func() == 10

    for i in range(10, 20):
        with subtests.test("stage 2", i=i):
            assert i % 2 == 0
```

참고

서브테스트의 대안은 [픽스처와 테스트 함수를 매개변수화하는 방법](parametrize.md#parametrize)을 참고하세요.

## 상세 수준

기본적으로 **서브테스트 실패**만 표시됩니다. 상세 수준을 높이면([`-v`](../reference/reference.md#cmdoption-v)) **통과한** 서브테스트의 진행 상황도 출력됩니다.

[`verbosity_subtests`](../reference/reference.md#confval-verbosity_subtests)를 설정해 서브테스트의 상세 수준을 제어할 수 있습니다.

## 타입 표기

[`pytest.Subtests`](../reference/reference.md#pytest.Subtests "pytest.Subtests")는 타입 어노테이션에 사용할 수 있도록 공개되어 있습니다.

```python
def test(subtests: pytest.Subtests) -> None: ...
```

## 매개변수화와 서브테스트 비교

[전통적인 pytest 매개변수화](parametrize.md#parametrize)와 `subtests`는 비슷하지만 중요한 차이점이 있고 용도도 다릅니다.

### 매개변수화

- 수집 시점에 이루어집니다.
- 개별 테스트를 생성합니다.
- 매개변수화된 테스트는 명령줄에서 참조할 수 있습니다.
- [`--last-failed`](../reference/reference.md#cmdoption-last-failed)처럼 테스트 실행을 다루는 플러그인과 잘 어울립니다.
- 의사 결정 테이블 테스트에 이상적입니다.

### 서브테스트

- 테스트 실행 중에 이루어집니다.
- 수집 시점에는 알 수 없습니다.
- 동적으로 생성할 수 있습니다.
- 명령줄에서 개별적으로 참조할 수 없습니다.
- 테스트 실행을 다루는 플러그인이 개별 서브테스트를 대상으로 지정할 수 없습니다.
- 서브테스트 안의 assertion이 실패해도 테스트가 중단되지 않으므로 모든 실패를 같은 보고서에서 볼 수 있습니다.

참고

이 기능은 원래 [pytest-subtests](https://github.com/pytest-dev/pytest-subtests)라는 별도의 플러그인으로 구현되었지만 `9.0`부터 코어에 병합되었습니다.

코어 구현은 플러그인 구현과 호환될 것입니다. 다만 서브테스트 출력을 제어하는 사용자 지정 명령줄 옵션은 포함하지 않습니다.
