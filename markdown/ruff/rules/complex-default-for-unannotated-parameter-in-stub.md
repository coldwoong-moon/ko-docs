<!-- 원문: https://docs.astral.sh/ruff/rules/complex-default-for-unannotated-parameter-in-stub/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# complex-default-for-unannotated-parameter-in-stub (PYI014)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.253">v0.0.253</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27complex-default-for-unannotated-parameter-in-stub%27%20OR%20PYI014)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fsimple_defaults.rs#L91" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

스텁에서 "단순"하지 않은 기본값을 가진, 타입이 지정되지 않은 함수 인수를 검사합니다("단순"한 값은 `int`, `float`, `complex`, `bytes`, `str`, `bool`, `None`, `...` 또는 단순한 컨테이너 리터럴을 말합니다).

## 왜 나쁜가요?

스텁(`.pyi`) 파일은 타입 힌트를 정의하기 위해 존재하며 런타임에 평가되지 않습니다. 따라서 스텁 파일의 함수 인수에 있는 기본값은 타입 검사기가 무시하므로 기본값을 두어서는 안 됩니다.

그러나 기본값을 사용하는 것은 IDE나 스텁 파일을 사용하는 다른 도구에 유용할 수 있으므로, "단순"한 값은 포함할 가치가 있을 수 있으며 이 규칙에서 허용됩니다.

복잡한 값을 포함하고 재현하는 대신, `...`를 사용하여 할당에 기본값이 있지만 그 값이 단순하지 않거나 현재 플랫폼 또는 Python 버전에 따라 달라짐을 나타내세요.

## 예제

```pyi
def foo(arg=bar()) -> None: ...
```

다음과 같이 고칩니다.

```pyi
def foo(arg=...) -> None: ...
```

## 참고 자료

- [`flake8-pyi`](https://github.com/PyCQA/flake8-pyi/blob/main/ERRORCODES.md)
