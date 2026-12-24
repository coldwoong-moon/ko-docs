<!-- 원문: https://docs.astral.sh/ruff/rules/sys-exit-alias/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# sys-exit-alias (PLR1722)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.156">v0.0.156</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27sys-exit-alias%27%20OR%20PLR1722)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fsys_exit_alias.rs#L53" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`exit()`와 `quit()`의 사용을 검사합니다.

## 왜 나쁜가요?

`exit`와 `quit`는 일반적으로 시작 중에 자동으로 임포트되는 `site` 모듈에서 제공합니다. 그러나 이 모듈이 임포트된다는 *보장은 없으므로* 이러한 함수를 사용하면 런타임에 `NameError`가 발생할 수 있습니다. 일반적으로 이러한 상수는 프로그램이 아니라 대화형 인터프리터에서 사용하기 위한 것입니다.

`sys` 모듈은 모든 컨텍스트에 존재하는 것이 보장되므로 `sys.exit()`를 사용하는 것이 좋습니다.

## 수정 안전성

이 수정은 항상 안전하지 않습니다. `exit`나 `quit`를 `sys.exit`로 바꾸면 동작이 다음과 같이 달라질 수 있습니다.

1. `site` 모듈이 임포트되지 않는 환경(예: `python -S` 사용)에서 코드를 실행하면 원래 코드는 `NameError`를 발생시키지만 수정된 코드는 정상적으로 실행됩니다.

1. `site.exit`와 `sys.exit`는 튜플 인수를 다르게 처리합니다. `site.exit`는 튜플을 일반 객체로 취급하여 항상 종료 코드 1을 반환하지만, `sys.exit`는 튜플의 내용을 해석하여 종료 코드를 결정합니다. 빈 튜플 ()의 종료 코드는 0이고, (2,)처럼 요소가 하나뿐인 튜플은 해당 요소의 값(2)을 종료 코드로 사용합니다.

## 예제

```python
if __name__ == "__main__":
    exit()
```

다음과 같이 고칩니다.

```python
import sys

if __name__ == "__main__":
    sys.exit()
```

## 참고 자료

- [Python 문서: `site` 모듈이 추가하는 상수](https://docs.python.org/3/library/constants.html#constants-added-by-the-site-module)
