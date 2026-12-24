<!-- 원문: https://docs.astral.sh/ruff/rules/import-private-name/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# import-private-name (PLC2701)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.1.14">v0.1.14</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27import-private-name%27%20OR%20PLC2701)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fimport_private_name.rs#L55" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

다른 모듈에서 비공개 이름(밑줄 `_`로 시작하는 이름)을 임포트하는 임포트 문을 검사합니다.

## 왜 나쁜가요?

[PEP 8]은 밑줄로 시작하는 이름이 비공개라고 명시합니다. 따라서 이런 이름은 정의된 모듈 밖에서 사용하도록 의도된 것이 아닙니다.

또한 비공개 임포트는 공개 API의 일부로 간주되지 않으므로 예상치 못한 변경이 일어나기 쉬우며, 특히 유의적 버전 관리(semantic versioning)의 적용을 받지 않고 변경될 수 있습니다.

대신 모듈의 공개 API를 사용하는 것을 고려하세요.

이 규칙은 타입 어노테이션에서만 사용되는 비공개 이름 임포트를 무시합니다. 이상적으로는 타입이 공개되어야 하지만, 서드파티 라이브러리를 사용할 때 항상 가능한 것은 아닙니다.

## 알려진 문제

비공개 이름을 정의한 모듈이 [PEP 420] 네임스페이스 패키지(즉, `__init__.py` 파일을 생략한 디렉터리)로 정의된 경우, 그 모듈 내부에서 비공개 이름을 임포트하는 것을 무시하지 않습니다. 네임스페이스 패키지는 [`namespace-packages`][namespace-packages] 설정으로 구성해야 합니다.

## 예제

```python
from foo import _bar
```

## 옵션

- [`namespace-packages`][namespace-packages]

## 참고 자료

- [PEP 8: 이름 지정 규칙](https://peps.python.org/pep-0008/#naming-conventions)
- [유의적 버전 관리](https://semver.org/)

[namespace-packages]: ../settings.md#namespace-packages
[pep 420]: https://peps.python.org/pep-0420/
[pep 8]: https://peps.python.org/pep-0008/
