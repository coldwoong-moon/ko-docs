<!-- 원문: https://docs.astral.sh/ruff/rules/line-contains-hack/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# line-contains-hack (FIX004)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.272">v0.0.272</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27line-contains-hack%27%20OR%20FIX004)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_fixme%2Frules%2Ftodos.rs#L113" target="_blank">소스 보기</a>
</small>

**[flake8-fixme](../rules.md#flake8-fixme-fix)** 린터에서 가져온 규칙입니다.

## 하는 일

"HACK" 주석을 검사합니다.

## 왜 나쁜가요?

"HACK" 주석은 해결해야 할 문제(보통 최적이 아닌 해결책이나 임시방편)를 설명하는 데 사용합니다.

코드를 배포하기 전에 문제를 해결하는 것을 고려하세요.

"HACK" 주석을 일종의 문서로 사용한다면 이 규칙이 프로젝트에 적합하지 않을 수 있다는 점에 유의하세요.

## 예제

```python
import os


def running_windows():  # HACK: Use platform module instead.
    try:
        os.mkdir("C:\\Windows\\System32\\")
    except FileExistsError:
        return True
    else:
        os.rmdir("C:\\Windows\\System32\\")
        return False
```
