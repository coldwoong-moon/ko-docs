<!-- 원문: https://numpy.org/doc/stable/user/how-to-verify-bug.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NumPy의 버그와 버그 수정 검증하기

이 하우투에서는 다음을 배웁니다.

- NumPy에 버그가 존재하는지 검증하기
- 버그에 대한 수정이 있다면 그 수정을 검증하기

검증 과정을 차근차근 살펴보면서 다음 방법을 배웁니다.

- (`virtualenv`를 사용해) Python 가상 환경 설정하기
- 먼저 버그가 발생하는 것을 확인하고 그다음 수정을 검증하기 위해 적절한 버전의 NumPy 설치하기

[이슈 16354](https://github.com/numpy/numpy/issues/16354)를 예로 사용합니다.

이 이슈는 다음과 같습니다.

> **제목**: *np.polymul의 반환 타입이 모두 0인 인수가 주어지면 np.float64 또는 np.complex128이 됨*
>
> *np.polymul은 한 인수가 모두 0이고 두 인수의 타입이 모두 np.int64 또는 np.float32일 때 np.float64 타입의 객체를 반환합니다. 모두 0인 np.complex64에서도 결과 타입이 np.complex128이 되는 비슷한 일이 일어납니다.*
>
> *0이 아닌 인수에서는 이런 일이 일어나지 않으며, 그 경우 결과는 예상대로입니다.*
>
> *이 버그는 np.convolve에는 없습니다.*
>
> **재현 코드 예제**:
>
> ```python
> >>> import numpy as np
> >>> np.__version__
> '1.18.4'
> >>> a = np.array([1,2,3])
> >>> z = np.array([0,0,0])
> >>> np.polymul(a.astype(np.int64), a.astype(np.int64)).dtype
> dtype('int64')
> >>> np.polymul(a.astype(np.int64), z.astype(np.int64)).dtype
> dtype('float64')
> >>> np.polymul(a.astype(np.float32), z.astype(np.float32)).dtype
> dtype('float64')
> >>> np.polymul(a.astype(np.complex64), z.astype(np.complex64)).dtype
> dtype('complex128')
> Numpy/Python version information:
> >>> import sys, numpy; print(numpy.__version__, sys.version)
> 1.18.4 3.7.5 (default, Nov  7 2019, 10:50:52) [GCC 8.3.0]
> ```

## 1. 가상 환경 설정하기

새 디렉터리를 만들고 그 안으로 들어가 선호하는 방법으로 가상 환경을 설정하세요. 예를 들어 linux나 macOS에서 `virtualenv`를 사용하는 방법은 다음과 같습니다.

```python
virtualenv venv_np_bug
source venv_np_bug/bin/activate
```

이렇게 하면 시스템/전역/기본 Python/NumPy 설치가 변경되지 않습니다.

## 2. 버그가 보고된 NumPy 버전 설치하기

보고서는 NumPy 버전 1.18.4를 언급하므로, 이 경우에는 그 버전을 설치해야 합니다.

이 버그는 특정 커밋이 아니라 릴리스와 관련되어 있으므로, `pip`으로 가상 환경에 설치하는 미리 빌드된 휠이면 충분합니다:

```python
pip install numpy==1.18.4
```

일부 버그는 이슈 보고서에서 언급한 NumPy 버전을 직접 빌드해야 할 수도 있습니다. 그 방법은 [소스에서 빌드하기](../building/index.md#building-from-source)를 참고하세요.

## 3. 버그 재현하기

[#16354](https://github.com/numpy/numpy/issues/16354)에 보고된 이슈는 메서드 [`numpy.polymul`](https://numpy.org/doc/2.5/reference/generated/numpy.polymul.html#numpy.polymul "(numpyref에서)")의 입력 중 하나가 0 배열이면 잘못된 `dtype`이 반환된다는 것입니다.

버그를 재현하려면 Python 터미널을 시작하고 버그 보고서에 있는 코드 조각을 입력한 다음, 결과가 이슈의 결과와 일치하는지 확인하세요:

```python
>>> import numpy as np
>>> np.__version__
'...' # 1.18.4
>>> a = np.array([1,2,3])
>>> z = np.array([0,0,0])
>>> np.polymul(a.astype(np.int64), a.astype(np.int64)).dtype
dtype('int64')
>>> np.polymul(a.astype(np.int64), z.astype(np.int64)).dtype
dtype('...') # float64
>>> np.polymul(a.astype(np.float32), z.astype(np.float32)).dtype
dtype('...') # float64
>>> np.polymul(a.astype(np.complex64), z.astype(np.complex64)).dtype
dtype('...') # complex128
```

보고된 대로 0 배열(위 예제의 `z`)이 [`numpy.polymul`](https://numpy.org/doc/2.5/reference/generated/numpy.polymul.html#numpy.polymul "(numpyref에서)")의 인수 중 하나이면 항상 잘못된 `dtype`이 반환됩니다.

## 4. 최신 버전의 NumPy에서 수정 여부 확인하기

버그에 대한 이슈 보고가 아직 해결되지 않았다면 추가 조치나 패치를 제출해야 합니다.

그러나 이 경우에는 이슈가 [PR 17577](https://github.com/numpy/numpy/pull/17577)로 해결되어 이제 닫혔습니다. 따라서 수정을 검증해 볼 수 있습니다.

수정을 검증하려면 다음과 같이 하세요.

1. 버그가 여전히 존재하는 버전의 NumPy를 제거합니다:

   ```python
   pip uninstall numpy
   ```
2. 최신 버전의 NumPy를 설치합니다:

   ```python
   pip install numpy
   ```
3. Python 터미널에서 버그의 존재를 검증하는 데 사용했던 보고된 코드 조각을 실행하고 이슈가 해결되었는지 확인합니다:

   ```python
   >>> import numpy as np
   >>> np.__version__
   '...' # 1.18.4
   >>> a = np.array([1,2,3])
   >>> z = np.array([0,0,0])
   >>> np.polymul(a.astype(np.int64), a.astype(np.int64)).dtype
   dtype('int64')
   >>> np.polymul(a.astype(np.int64), z.astype(np.int64)).dtype
   dtype('int64')
   >>> np.polymul(a.astype(np.float32), z.astype(np.float32)).dtype
   dtype('float32')
   >>> np.polymul(a.astype(np.complex64), z.astype(np.complex64)).dtype
   dtype('complex64')
   ```

이제 0 배열이 [`numpy.polymul`](https://numpy.org/doc/2.5/reference/generated/numpy.polymul.html#numpy.polymul "(numpyref에서)")의 인수 중 하나인 경우에도 올바른 `dtype`이 반환된다는 점에 유의하세요.

## 5. 버그를 검증하고 수정하여 NumPy 개발 지원하기

[NumPy GitHub 이슈 페이지](https://github.com/numpy/numpy/issues)로 가서 아직 확인되지 않은 다른 버그의 존재를 확인할 수 있는지 살펴보세요. 특히 버그가 더 새로운 버전의 NumPy에서 재현되는지 알면 개발자에게 유용합니다.

버그의 존재를 검증하는 댓글은 둘 이상의 사용자가 이슈를 재현할 수 있다는 사실을 NumPy 개발자에게 알려 줍니다.
