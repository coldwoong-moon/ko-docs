<!-- 원문: https://docs.astral.sh/ruff/rules/useless-with-lock/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# useless-with-lock (PLW2101)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27useless-with-lock%27%20OR%20PLW2101)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fuseless_with_lock.rs#L51" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

`with` 문에서 생성되어 즉시 버려지는 락 객체를 검사합니다.

## 왜 나쁜가요?

락은 스레드 간에 공유할 때만 의미가 있으므로 `with` 문에서 (`threading.Lock` 등으로) 락을 만드는 것은 아무런 효과가 없습니다.

대신 `with` 문 밖에서 락을 변수에 대입하고 그 변수를 스레드 간에 공유하세요.

## 예제

```python
import threading

counter = 0


def increment():
    global counter

    with threading.Lock():
        counter += 1
```

다음과 같이 고칩니다.

```python
import threading

counter = 0
lock = threading.Lock()


def increment():
    global counter

    with lock:
        counter += 1
```

## 참고 자료

- [Python 문서: `Lock Objects`](https://docs.python.org/3/library/threading.html#lock-objects)
