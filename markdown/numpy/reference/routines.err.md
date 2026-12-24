<!-- 원문: https://numpy.org/doc/stable/reference/routines.err.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 부동소수점 오류 처리

오류 처리 설정은 [`contextvars`](../../python/library/contextvars.md#module-contextvars "(in Python v3.15)")에 저장되므로 서로 다른 스레드나 비동기 태스크가 독립적인 구성을 가질 수 있습니다. 자세한 내용은 [스레드 안전성](thread_safety.md#thread-safety)를 참고하세요.

## numpy가 수치 예외를 처리하는 방식

기본값은 `invalid`, `divide`, `overflow`에 대해서는 `'warn'`, `underflow`에 대해서는 `'ignore'`입니다. 그러나 이는 변경할 수 있으며, 예외 종류별로 따로 설정할 수도 있습니다. 여러 동작은 다음과 같습니다.

- `'ignore'` : 예외가 일어나도 아무 조치도 취하지 않습니다.
- `'warn'` : (Python [`warnings`](../../python/library/warnings.md#module-warnings "(in Python v3.15)") 모듈을 통해) [`RuntimeWarning`](../../python/builtins/exceptions.md#RuntimeWarning "(in Python v3.15)")을 출력합니다.
- `'raise'` : [`FloatingPointError`](../../python/builtins/exceptions.md#FloatingPointError "(in Python v3.15)")를 발생시킵니다.
- `'call'` : 지정한 함수를 호출합니다.
- `'print'` : 경고를 `stdout`에 직접 출력합니다.
- `'log'` : 오류를 Log 객체에 기록합니다.

이러한 동작은 모든 종류의 오류 또는 특정 오류에 대해 설정할 수 있습니다.

- `all` : 모든 수치 예외에 적용합니다
- `invalid` : NaN이 생성될 때입니다
- `divide` : 0으로 나누기입니다(정수도 해당됩니다!)
- `overflow` : 부동소수점 오버플로입니다
- `underflow` : 부동소수점 언더플로입니다

정수를 0으로 나누는 경우도 같은 메커니즘으로 처리된다는 점에 유의하세요.

오류 처리 모드는 [`numpy.errstate`](generated/numpy.errstate.md#numpy.errstate "numpy.errstate") 컨텍스트 관리자로 구성할 수 있습니다.

## 예제

```python
>>> with np.errstate(all='warn'):
...     np.zeros(5, dtype=np.float32) / 0.0
<python-input-1>:2: RuntimeWarning: invalid value encountered in divide
array([nan, nan, nan, nan, nan], dtype=float32)
```

```python
>>> with np.errstate(under='ignore'):
...     np.array([1.e-100])**10
array([0.])
```

```python
>>> with np.errstate(invalid='raise'):
...     np.sqrt(np.array([-1.]))
...
Traceback (most recent call last):
  File "<python-input-1>", line 2, in <module>
    np.sqrt(np.array([-1.]))
    ~~~~~~~^^^^^^^^^^^^^^^^^
FloatingPointError: invalid value encountered in sqrt
```

```python
>>> def errorhandler(errstr, errflag):
...     print("saw stupid error!")
>>> with np.errstate(call=errorhandler, all='call'):
...     np.zeros(5, dtype=np.int32) / 0
saw stupid error!
array([nan, nan, nan, nan, nan])
```

## 오류 처리 설정하기와 가져오기

|  |  |
| --- | --- |
| [`seterr`](https://numpy.org/doc/2.5/reference/generated/numpy.seterr.html#numpy.seterr "(numpyref에서)")([all, divide, over, under, invalid]) | 부동소수점 오류를 처리하는 방식을 설정합니다. |
| [`geterr`](https://numpy.org/doc/2.5/reference/generated/numpy.geterr.html#numpy.geterr "(numpyref에서)")() | 현재의 부동소수점 오류 처리 방식을 가져옵니다. |
| [`seterrcall`](https://numpy.org/doc/2.5/reference/generated/numpy.seterrcall.html#numpy.seterrcall "(numpyref에서)")(func) | 부동소수점 오류 콜백 함수 또는 로그 객체를 설정합니다. |
| [`geterrcall`](https://numpy.org/doc/2.5/reference/generated/numpy.geterrcall.html#numpy.geterrcall "(numpyref에서)")() | 부동소수점 오류에 사용되는 현재 콜백 함수를 반환합니다. |
| [`errstate`](generated/numpy.errstate.md#numpy.errstate "numpy.errstate")(**kwargs) | 부동소수점 오류 처리를 위한 컨텍스트 관리자입니다. |
