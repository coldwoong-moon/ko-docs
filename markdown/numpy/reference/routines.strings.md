<!-- 원문: https://numpy.org/doc/stable/reference/routines.strings.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 문자열 기능

[`numpy.strings`](#module-numpy.strings "numpy.strings") 모듈은 [`numpy.str_`](arrays.scalars.md#numpy.str_ "numpy.str_") 또는 [`numpy.bytes_`](arrays.scalars.md#numpy.bytes_ "numpy.bytes_") 타입의 배열에 대해 동작하는 유니버설 함수 모음을 제공합니다. 예를 들면 다음과 같습니다.

```python
>>> np.strings.add(["num", "doc"], ["py", "umentation"])
array(['numpy', 'documentation'], dtype='<U13')
```

이러한 유니버설 함수는 [`numpy.char`](routines.char.md#module-numpy.char "numpy.char")에서도 사용됩니다. 이 모듈은 [`numpy.char.chararray`](https://numpy.org/doc/2.5/reference/generated/numpy.char.chararray.html#numpy.char.chararray "(numpyref에서)") 배열 서브클래스를 제공하며, 해당 루틴들도 성능상의 이점을 얻게 하기 위함입니다.

참고

NumPy 2.0 이전에는 모든 문자열 기능이 고정 폭 문자열에 대해서만 동작하는 [`numpy.char`](routines.char.md#module-numpy.char "numpy.char")에 있었습니다. 그 모듈은 업데이트를 받지 않으며 향후 어느 시점에 사용 중단될 것입니다.

## 문자열 연산

|  |  |
| --- | --- |
| [`add`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.add.html#numpy.strings.add "(numpyref에서)") |  |
| [`center`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.center.html#numpy.strings.center "(numpyref에서)")(a, width[, fillchar]) | 요소를 길이가 *width*인 문자열의 가운데에 배치한 *a*의 사본을 반환합니다. |
| [`capitalize`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.capitalize.html#numpy.strings.capitalize "(numpyref에서)")(a) | 각 요소의 첫 문자만 대문자로 바꾼 `a`의 사본을 반환합니다. |
| [`decode`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.decode.html#numpy.strings.decode "(numpyref에서)")(a[, encoding, errors]) | 요소별로 [`bytes.decode`](../../python/builtins/stdtypes.md#bytes.decode "(in Python v3.15)")를 호출합니다. |
| [`encode`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.encode.html#numpy.strings.encode "(numpyref에서)")(a[, encoding, errors]) | 요소별로 [`str.encode`](../../python/builtins/stdtypes.md#str.encode "(in Python v3.15)")를 호출합니다. |
| [`expandtabs`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.expandtabs.html#numpy.strings.expandtabs "(numpyref에서)")(a[, tabsize]) | 모든 탭 문자를 하나 이상의 공백으로 바꾼 각 문자열 요소의 사본을 반환합니다. |
| [`ljust`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.ljust.html#numpy.strings.ljust "(numpyref에서)")(a, width[, fillchar]) | *a*의 요소를 길이가 *width*인 문자열에서 왼쪽 정렬한 배열을 반환합니다. |
| [`lower`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.lower.html#numpy.strings.lower "(numpyref에서)")(a) | 요소를 소문자로 변환한 배열을 반환합니다. |
| [`lstrip`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.lstrip.html#numpy.strings.lstrip "(numpyref에서)")(a[, chars]) | *a*의 각 요소에 대해 앞쪽 문자를 제거한 사본을 반환합니다. |
| [`mod`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.mod.html#numpy.strings.mod "(numpyref에서)")(a, values) | (a % i), 즉 Python 2.6 이전의 문자열 형식 지정(보간)을 str 또는 unicode의 array_like 쌍에 대해 요소별로 반환합니다. |
| [`multiply`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.multiply.html#numpy.strings.multiply "(numpyref에서)")(a, i) | (a * i), 즉 문자열의 다중 이어 붙이기를 요소별로 반환합니다. |
| [`partition`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.partition.html#numpy.strings.partition "(numpyref에서)")(a, sep) | `a`의 각 요소를 `sep`을 기준으로 나눕니다. |
| [`replace`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.replace.html#numpy.strings.replace "(numpyref에서)")(a, old, new[, count]) | `a`의 각 요소에 대해 부분 문자열 `old`가 나타나는 곳을 `new`로 바꾼 문자열의 사본을 반환합니다. |
| [`rjust`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.rjust.html#numpy.strings.rjust "(numpyref에서)")(a, width[, fillchar]) | *a*의 요소를 길이가 *width*인 문자열에서 오른쪽 정렬한 배열을 반환합니다. |
| [`rpartition`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.rpartition.html#numpy.strings.rpartition "(numpyref에서)")(a, sep) | 각 요소를 가장 오른쪽 구분자를 기준으로 나눕니다(분할합니다). |
| [`rstrip`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.rstrip.html#numpy.strings.rstrip "(numpyref에서)")(a[, chars]) | *a*의 각 요소에 대해 뒤쪽 문자를 제거한 사본을 반환합니다. |
| [`slice`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.slice.html#numpy.strings.slice "(numpyref에서)")(a[, start, stop, step]) | *start*, *stop*, *step*으로 지정한 슬라이스로 *a*의 문자열을 슬라이싱합니다. |
| [`strip`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.strip.html#numpy.strings.strip "(numpyref에서)")(a[, chars]) | *a*의 각 요소에 대해 앞쪽과 뒤쪽 문자를 제거한 사본을 반환합니다. |
| [`swapcase`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.swapcase.html#numpy.strings.swapcase "(numpyref에서)")(a) | 대문자는 소문자로, 소문자는 대문자로 변환한 문자열의 사본을 요소별로 반환합니다. |
| [`title`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.title.html#numpy.strings.title "(numpyref에서)")(a) | 문자열 또는 유니코드를 타이틀 케이스로 바꾼 버전을 요소별로 반환합니다. |
| [`translate`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.translate.html#numpy.strings.translate "(numpyref에서)")(a, table[, deletechars]) | *a*의 각 요소에 대해, 선택적 인수 *deletechars*에 있는 문자를 모두 제거하고 나머지 문자를 주어진 변환 테이블로 매핑한 문자열의 사본을 반환합니다. |
| [`upper`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.upper.html#numpy.strings.upper "(numpyref에서)")(a) | 요소를 대문자로 변환한 배열을 반환합니다. |
| [`zfill`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.zfill.html#numpy.strings.zfill "(numpyref에서)")(a, width) | 왼쪽을 0으로 채운 숫자 문자열을 반환합니다. |

## 비교

[`numpy.strings`](#module-numpy.strings "numpy.strings") 모듈은 이제 문자열 배열에 대해서도 동작할 수 있는 비교 유니버설 함수도 내보냅니다.

|  |  |
| --- | --- |
| [`equal`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.equal.html#numpy.strings.equal "(numpyref에서)") |  |
| [`not_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.not_equal.html#numpy.strings.not_equal "(numpyref에서)") |  |
| [`greater_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.greater_equal.html#numpy.strings.greater_equal "(numpyref에서)") |  |
| [`less_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.less_equal.html#numpy.strings.less_equal "(numpyref에서)") |  |
| [`greater`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.greater.html#numpy.strings.greater "(numpyref에서)") |  |
| [`less`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.less.html#numpy.strings.less "(numpyref에서)") |  |

## 문자열 정보

|  |  |
| --- | --- |
| [`count`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.count.html#numpy.strings.count "(numpyref에서)")(a, sub[, start, end]) | 범위 [`start`, `end`) 안에서 부분 문자열 `sub`가 겹치지 않게 나타나는 횟수를 담은 배열을 반환합니다. |
| [`endswith`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.endswith.html#numpy.strings.endswith "(numpyref에서)")(a, suffix[, start, end]) | `a`의 문자열 요소가 `suffix`로 끝나면 *True*, 그렇지 않으면 *False*인 불리언 배열을 반환합니다. |
| [`find`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.find.html#numpy.strings.find "(numpyref에서)")(a, sub[, start, end]) | 각 요소에 대해, `sub`가 범위 [`start`, `end`) 안에 포함되도록 부분 문자열 `sub`가 발견되는 문자열 내 가장 낮은 인덱스를 반환합니다. |
| [`index`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.index.html#numpy.strings.index "(numpyref에서)")(a, sub[, start, end]) | [`find`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.find.html#numpy.strings.find "(numpyref에서)")와 같지만, 부분 문자열을 찾지 못하면 [`ValueError`](../../python/builtins/exceptions.md#ValueError "(in Python v3.15)")가 발생합니다. |
| [`isalnum`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.isalnum.html#numpy.strings.isalnum "(numpyref에서)") |  |
| [`isalpha`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.isalpha.html#numpy.strings.isalpha "(numpyref에서)") |  |
| [`isdecimal`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.isdecimal.html#numpy.strings.isdecimal "(numpyref에서)") |  |
| [`isdigit`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.isdigit.html#numpy.strings.isdigit "(numpyref에서)") |  |
| [`islower`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.islower.html#numpy.strings.islower "(numpyref에서)") |  |
| [`isnumeric`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.isnumeric.html#numpy.strings.isnumeric "(numpyref에서)") |  |
| [`isspace`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.isspace.html#numpy.strings.isspace "(numpyref에서)") |  |
| [`istitle`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.istitle.html#numpy.strings.istitle "(numpyref에서)") |  |
| [`isupper`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.isupper.html#numpy.strings.isupper "(numpyref에서)") |  |
| [`rfind`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.rfind.html#numpy.strings.rfind "(numpyref에서)")(a, sub[, start, end]) | 각 요소에 대해, `sub`가 범위 [`start`, `end`) 안에 포함되도록 부분 문자열 `sub`가 발견되는 문자열 내 가장 높은 인덱스를 반환합니다. |
| [`rindex`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.rindex.html#numpy.strings.rindex "(numpyref에서)")(a, sub[, start, end]) | [`rfind`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.rfind.html#numpy.strings.rfind "(numpyref에서)")와 같지만, 부분 문자열 *sub*를 찾지 못하면 [`ValueError`](../../python/builtins/exceptions.md#ValueError "(in Python v3.15)")가 발생합니다. |
| [`startswith`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.startswith.html#numpy.strings.startswith "(numpyref에서)")(a, prefix[, start, end]) | `a`의 문자열 요소가 `prefix`로 시작하면 *True*, 그렇지 않으면 *False*인 불리언 배열을 반환합니다. |
| [`str_len`](https://numpy.org/doc/2.5/reference/generated/numpy.strings.str_len.html#numpy.strings.str_len "(numpyref에서)") |  |
