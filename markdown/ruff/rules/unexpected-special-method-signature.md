<!-- 원문: https://docs.astral.sh/ruff/rules/unexpected-special-method-signature/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unexpected-special-method-signature (PLE0302)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.263">v0.0.263</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unexpected-special-method-signature%27%20OR%20PLE0302)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Funexpected_special_method_signature.rs#L113" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

예상과 다른 메서드 시그니처를 가진 "특수" 메서드를 검사합니다.

## 왜 나쁜가요?

`__len__` 같은 "특수" 메서드는 정해진 표준 함수 시그니처를 따라야 합니다. 표준이 아닌 함수 시그니처로 "특수" 메서드를 구현하면 해당 클래스의 사용자에게 예기치 않은 의외의 동작이 발생할 수 있습니다.

## 예제

```python
class Bookshelf:
    def __init__(self):
        self._books = ["Foo", "Bar", "Baz"]

    def __len__(self, index):  # __len__ does not except an index parameter
        return len(self._books)

    def __getitem__(self, index):
        return self._books[index]
```

다음과 같이 고칩니다.

```python
class Bookshelf:
    def __init__(self):
        self._books = ["Foo", "Bar", "Baz"]

    def __len__(self):
        return len(self._books)

    def __getitem__(self, index):
        return self._books[index]
```

## 참고 자료

- [Python 문서: 데이터 모델](https://docs.python.org/3/reference/datamodel.html)
