<!-- 원문: https://numpy.org/doc/stable/dev/spin.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Spin: NumPy의 개발자 도구

NumPy는 소스에서 빌드하기, 테스트 실행하기, 문서 빌드하기, 다른 개발자 작업 흐름 관리하기와 같은 일반적인 개발 작업을 지원하기 위해 `spin`이라는 명령줄 도구를 사용합니다.

`spin` 도구는 NumPy 자체를 작업하는 기여자에게 일관된 인터페이스를 제공하며, 여러 기반 도구와 설정을 NumPy의 개발 규칙을 따르는 단일 명령으로 감쌉니다. 전체 테스트 스위트는 다음과 같이 실행합니다:

```python
$ spin test -m full
```

테스트의 일부를 실행합니다:

```python
$ spin test -t numpy/_core/tests
```

커버리지와 함께 테스트를 실행합니다:

```python
$ spin test --coverage
```

문서를 빌드합니다:

```python
$ spin docs
```
