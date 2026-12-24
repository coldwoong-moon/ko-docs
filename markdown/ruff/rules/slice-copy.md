<!-- 원문: https://docs.astral.sh/ruff/rules/slice-copy/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# slice-copy (FURB145)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.290">v0.0.290</a>부터) ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27slice-copy%27%20OR%20FURB145)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fslice_copy.rs#L44" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

리스트를 복사하기 위해 범위를 지정하지 않은 슬라이스 표현식을 사용하는지 검사합니다.

## 왜 나쁜가요?

`list.copy` 메서드가 더 읽기 쉽고 다른 타입을 복사하는 방식과도 일관됩니다.

## 알려진 문제

이 규칙은 리터럴로 생성되었거나 타입 어노테이션이 있는 리스트만 감지하므로, 타입 추론의 한계로 인해 거짓 음성이 나오기 쉽습니다.

## 예제

```python
a = [1, 2, 3]
b = a[:]
```

다음과 같이 고칩니다.

```python
a = [1, 2, 3]
b = a.copy()
```

## 수정 안전성

슬라이스 표현식에 주석이 포함된 경우를 제외하고 이 규칙의 수정은 안전한 것으로 표시됩니다.

## 참고 자료

- [Python 문서: 가변 시퀀스 타입](https://docs.python.org/3/library/stdtypes.html#mutable-sequence-types)
