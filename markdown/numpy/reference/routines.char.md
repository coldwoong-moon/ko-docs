<!-- 원문: https://numpy.org/doc/stable/reference/routines.char.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 레거시 고정 폭 문자열 기능

레거시

이 하위 모듈은 레거시로 간주되며 더 이상 업데이트를 받지 않습니다. 이는 향후 NumPy 버전에서 제거될 수 있다는 의미이기도 합니다. 이 모듈의 문자열 연산은 향후 사용 중단될 예정이며, [`numpy.char.chararray`](https://numpy.org/doc/2.5/reference/generated/numpy.char.chararray.html#numpy.char.chararray "(numpyref에서)") 클래스는 NumPy 2.5에서 사용 중단되었습니다. 대신 [`numpy.strings`](routines.strings.md#module-numpy.strings "numpy.strings")를 사용하세요.

[`numpy.char`](#module-numpy.char "numpy.char") 모듈은 [`numpy.str_`](arrays.scalars.md#numpy.str_ "numpy.str_") 또는 [`numpy.bytes_`](arrays.scalars.md#numpy.bytes_ "numpy.bytes_") 타입의 배열을 위한 벡터화된 문자열 연산 모음을 제공합니다. 예를 들면 다음과 같습니다

```python
>>> import numpy as np
>>> np.char.capitalize(["python", "numpy"])
array(['Python', 'Numpy'], dtype='<U6')
>>> np.char.add(["num", "doc"], ["py", "umentation"])
array(['numpy', 'documentation'], dtype='<U13')
```

이 모듈의 메서드는 [`string`](../../python/library/string.md#module-string "(in Python v3.15)")의 메서드를 기반으로 합니다

## 문자열 연산

|  |  |
| --- | --- |
| [`add`](https://numpy.org/doc/2.5/reference/generated/numpy.char.add.html#numpy.char.add "(numpyref에서)") |  |
| [`multiply`](https://numpy.org/doc/2.5/reference/generated/numpy.char.multiply.html#numpy.char.multiply "(numpyref에서)")(a, i) | (a * i), 즉 문자열의 다중 이어 붙이기를 요소별로 반환합니다. |
| [`mod`](https://numpy.org/doc/2.5/reference/generated/numpy.char.mod.html#numpy.char.mod "(numpyref에서)")(a, values) | (a % i), 즉 Python 2.6 이전의 문자열 형식 지정(보간)을 str 또는 unicode의 array_like 쌍에 대해 요소별로 반환합니다. |
| [`capitalize`](https://numpy.org/doc/2.5/reference/generated/numpy.char.capitalize.html#numpy.char.capitalize "(numpyref에서)")(a) | 각 요소의 첫 문자만 대문자로 바꾼 `a`의 사본을 반환합니다. |
| [`center`](https://numpy.org/doc/2.5/reference/generated/numpy.char.center.html#numpy.char.center "(numpyref에서)")(a, width[, fillchar]) | 요소를 길이가 *width*인 문자열의 가운데에 배치한 *a*의 사본을 반환합니다. |
| [`decode`](https://numpy.org/doc/2.5/reference/generated/numpy.char.decode.html#numpy.char.decode "(numpyref에서)")(a[, encoding, errors]) | 요소별로 [`bytes.decode`](../../python/builtins/stdtypes.md#bytes.decode "(in Python v3.15)")를 호출합니다. |
| [`encode`](https://numpy.org/doc/2.5/reference/generated/numpy.char.encode.html#numpy.char.encode "(numpyref에서)")(a[, encoding, errors]) | 요소별로 [`str.encode`](../../python/builtins/stdtypes.md#str.encode "(in Python v3.15)")를 호출합니다. |
| [`expandtabs`](https://numpy.org/doc/2.5/reference/generated/numpy.char.expandtabs.html#numpy.char.expandtabs "(numpyref에서)")(a[, tabsize]) | 모든 탭 문자를 하나 이상의 공백으로 바꾼 각 문자열 요소의 사본을 반환합니다. |
| [`join`](https://numpy.org/doc/2.5/reference/generated/numpy.char.join.html#numpy.char.join "(numpyref에서)")(sep, seq) | 시퀀스 *seq*에 있는 문자열을 이어 붙인 문자열을 반환합니다. |
| [`ljust`](https://numpy.org/doc/2.5/reference/generated/numpy.char.ljust.html#numpy.char.ljust "(numpyref에서)")(a, width[, fillchar]) | *a*의 요소를 길이가 *width*인 문자열에서 왼쪽 정렬한 배열을 반환합니다. |
| [`lower`](https://numpy.org/doc/2.5/reference/generated/numpy.char.lower.html#numpy.char.lower "(numpyref에서)")(a) | 요소를 소문자로 변환한 배열을 반환합니다. |
| [`lstrip`](https://numpy.org/doc/2.5/reference/generated/numpy.char.lstrip.html#numpy.char.lstrip "(numpyref에서)")(a[, chars]) | *a*의 각 요소에 대해 앞쪽 문자를 제거한 사본을 반환합니다. |
| [`partition`](https://numpy.org/doc/2.5/reference/generated/numpy.char.partition.html#numpy.char.partition "(numpyref에서)")(a, sep) | *a*의 각 요소를 *sep*을 기준으로 나눕니다. |
| [`replace`](https://numpy.org/doc/2.5/reference/generated/numpy.char.replace.html#numpy.char.replace "(numpyref에서)")(a, old, new[, count]) | `a`의 각 요소에 대해 부분 문자열 `old`가 나타나는 곳을 `new`로 바꾼 문자열의 사본을 반환합니다. |
| [`rjust`](https://numpy.org/doc/2.5/reference/generated/numpy.char.rjust.html#numpy.char.rjust "(numpyref에서)")(a, width[, fillchar]) | *a*의 요소를 길이가 *width*인 문자열에서 오른쪽 정렬한 배열을 반환합니다. |
| [`rpartition`](https://numpy.org/doc/2.5/reference/generated/numpy.char.rpartition.html#numpy.char.rpartition "(numpyref에서)")(a, sep) | 각 요소를 가장 오른쪽 구분자를 기준으로 나눕니다(분할합니다). |
| [`rsplit`](https://numpy.org/doc/2.5/reference/generated/numpy.char.rsplit.html#numpy.char.rsplit "(numpyref에서)")(a[, sep, maxsplit]) | *a*의 각 요소에 대해 *sep*을 구분 문자열로 사용하여 문자열에 있는 단어의 리스트를 반환합니다. |
| [`rstrip`](https://numpy.org/doc/2.5/reference/generated/numpy.char.rstrip.html#numpy.char.rstrip "(numpyref에서)")(a[, chars]) | *a*의 각 요소에 대해 뒤쪽 문자를 제거한 사본을 반환합니다. |
| [`split`](https://numpy.org/doc/2.5/reference/generated/numpy.char.split.html#numpy.char.split "(numpyref에서)")(a[, sep, maxsplit]) | *a*의 각 요소에 대해 *sep*을 구분 문자열로 사용하여 문자열에 있는 단어의 리스트를 반환합니다. |
| [`splitlines`](https://numpy.org/doc/2.5/reference/generated/numpy.char.splitlines.html#numpy.char.splitlines "(numpyref에서)")(a[, keepends]) | *a*의 각 요소에 대해 줄 경계에서 나눈, 요소 안의 줄 리스트를 반환합니다. |
| [`strip`](https://numpy.org/doc/2.5/reference/generated/numpy.char.strip.html#numpy.char.strip "(numpyref에서)")(a[, chars]) | *a*의 각 요소에 대해 앞쪽과 뒤쪽 문자를 제거한 사본을 반환합니다. |
| [`swapcase`](https://numpy.org/doc/2.5/reference/generated/numpy.char.swapcase.html#numpy.char.swapcase "(numpyref에서)")(a) | 대문자는 소문자로, 소문자는 대문자로 변환한 문자열의 사본을 요소별로 반환합니다. |
| [`title`](https://numpy.org/doc/2.5/reference/generated/numpy.char.title.html#numpy.char.title "(numpyref에서)")(a) | 문자열 또는 유니코드를 타이틀 케이스로 바꾼 버전을 요소별로 반환합니다. |
| [`translate`](https://numpy.org/doc/2.5/reference/generated/numpy.char.translate.html#numpy.char.translate "(numpyref에서)")(a, table[, deletechars]) | *a*의 각 요소에 대해, 선택적 인수 *deletechars*에 있는 문자를 모두 제거하고 나머지 문자를 주어진 변환 테이블로 매핑한 문자열의 사본을 반환합니다. |
| [`upper`](https://numpy.org/doc/2.5/reference/generated/numpy.char.upper.html#numpy.char.upper "(numpyref에서)")(a) | 요소를 대문자로 변환한 배열을 반환합니다. |
| [`zfill`](https://numpy.org/doc/2.5/reference/generated/numpy.char.zfill.html#numpy.char.zfill "(numpyref에서)")(a, width) | 왼쪽을 0으로 채운 숫자 문자열을 반환합니다. |

## 비교

표준 numpy 비교 연산자와 달리, *char* 모듈의 비교 연산자는 비교를 수행하기 전에 뒤쪽 공백 문자를 제거합니다.

|  |  |
| --- | --- |
| [`equal`](https://numpy.org/doc/2.5/reference/generated/numpy.char.equal.html#numpy.char.equal "(numpyref에서)")(x1, x2) | (x1 == x2)를 요소별로 반환합니다. |
| [`not_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.char.not_equal.html#numpy.char.not_equal "(numpyref에서)")(x1, x2) | (x1 != x2)를 요소별로 반환합니다. |
| [`greater_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.char.greater_equal.html#numpy.char.greater_equal "(numpyref에서)")(x1, x2) | (x1 >= x2)를 요소별로 반환합니다. |
| [`less_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.char.less_equal.html#numpy.char.less_equal "(numpyref에서)")(x1, x2) | (x1 <= x2)를 요소별로 반환합니다. |
| [`greater`](https://numpy.org/doc/2.5/reference/generated/numpy.char.greater.html#numpy.char.greater "(numpyref에서)")(x1, x2) | (x1 > x2)를 요소별로 반환합니다. |
| [`less`](https://numpy.org/doc/2.5/reference/generated/numpy.char.less.html#numpy.char.less "(numpyref에서)")(x1, x2) | (x1 < x2)를 요소별로 반환합니다. |
| [`compare_chararrays`](https://numpy.org/doc/2.5/reference/generated/numpy.char.compare_chararrays.html#numpy.char.compare_chararrays "(numpyref에서)")(a1, a2, cmp, rstrip) | *cmp*로 지정한 비교 연산자를 사용하여 두 문자열 배열의 요소별 비교를 수행합니다. |

## 문자열 정보

|  |  |
| --- | --- |
| [`count`](https://numpy.org/doc/2.5/reference/generated/numpy.char.count.html#numpy.char.count "(numpyref에서)")(a, sub[, start, end]) | 범위 [`start`, `end`) 안에서 부분 문자열 `sub`가 겹치지 않게 나타나는 횟수를 담은 배열을 반환합니다. |
| [`endswith`](https://numpy.org/doc/2.5/reference/generated/numpy.char.endswith.html#numpy.char.endswith "(numpyref에서)")(a, suffix[, start, end]) | `a`의 문자열 요소가 `suffix`로 끝나면 *True*, 그렇지 않으면 *False*인 불리언 배열을 반환합니다. |
| [`find`](https://numpy.org/doc/2.5/reference/generated/numpy.char.find.html#numpy.char.find "(numpyref에서)")(a, sub[, start, end]) | 각 요소에 대해, `sub`가 범위 [`start`, `end`) 안에 포함되도록 부분 문자열 `sub`가 발견되는 문자열 내 가장 낮은 인덱스를 반환합니다. |
| [`index`](https://numpy.org/doc/2.5/reference/generated/numpy.char.index.html#numpy.char.index "(numpyref에서)")(a, sub[, start, end]) | [`find`](https://numpy.org/doc/2.5/reference/generated/numpy.char.find.html#numpy.char.find "(numpyref에서)")와 같지만, 부분 문자열을 찾지 못하면 [`ValueError`](../../python/builtins/exceptions.md#ValueError "(in Python v3.15)")가 발생합니다. |
| [`isalpha`](https://numpy.org/doc/2.5/reference/generated/numpy.char.isalpha.html#numpy.char.isalpha "(numpyref에서)") |  |
| [`isalnum`](https://numpy.org/doc/2.5/reference/generated/numpy.char.isalnum.html#numpy.char.isalnum "(numpyref에서)") |  |
| [`isdecimal`](https://numpy.org/doc/2.5/reference/generated/numpy.char.isdecimal.html#numpy.char.isdecimal "(numpyref에서)") |  |
| [`isdigit`](https://numpy.org/doc/2.5/reference/generated/numpy.char.isdigit.html#numpy.char.isdigit "(numpyref에서)") |  |
| [`islower`](https://numpy.org/doc/2.5/reference/generated/numpy.char.islower.html#numpy.char.islower "(numpyref에서)") |  |
| [`isnumeric`](https://numpy.org/doc/2.5/reference/generated/numpy.char.isnumeric.html#numpy.char.isnumeric "(numpyref에서)") |  |
| [`isspace`](https://numpy.org/doc/2.5/reference/generated/numpy.char.isspace.html#numpy.char.isspace "(numpyref에서)") |  |
| [`istitle`](https://numpy.org/doc/2.5/reference/generated/numpy.char.istitle.html#numpy.char.istitle "(numpyref에서)") |  |
| [`isupper`](https://numpy.org/doc/2.5/reference/generated/numpy.char.isupper.html#numpy.char.isupper "(numpyref에서)") |  |
| [`rfind`](https://numpy.org/doc/2.5/reference/generated/numpy.char.rfind.html#numpy.char.rfind "(numpyref에서)")(a, sub[, start, end]) | 각 요소에 대해, `sub`가 범위 [`start`, `end`) 안에 포함되도록 부분 문자열 `sub`가 발견되는 문자열 내 가장 높은 인덱스를 반환합니다. |
| [`rindex`](https://numpy.org/doc/2.5/reference/generated/numpy.char.rindex.html#numpy.char.rindex "(numpyref에서)")(a, sub[, start, end]) | [`rfind`](https://numpy.org/doc/2.5/reference/generated/numpy.char.rfind.html#numpy.char.rfind "(numpyref에서)")와 같지만, 부분 문자열 *sub*를 찾지 못하면 [`ValueError`](../../python/builtins/exceptions.md#ValueError "(in Python v3.15)")가 발생합니다. |
| [`startswith`](https://numpy.org/doc/2.5/reference/generated/numpy.char.startswith.html#numpy.char.startswith "(numpyref에서)")(a, prefix[, start, end]) | `a`의 문자열 요소가 `prefix`로 시작하면 *True*, 그렇지 않으면 *False*인 불리언 배열을 반환합니다. |
| [`str_len`](https://numpy.org/doc/2.5/reference/generated/numpy.char.str_len.html#numpy.char.str_len "(numpyref에서)") |  |

## 편의 클래스

|  |  |
| --- | --- |
| [`array`](https://numpy.org/doc/2.5/reference/generated/numpy.char.array.html#numpy.char.array "(numpyref에서)")(obj[, itemsize, copy, unicode, order]) | [`chararray`](https://numpy.org/doc/2.5/reference/generated/numpy.char.chararray.html#numpy.char.chararray "(numpyref에서)")를 생성합니다. |
| [`asarray`](https://numpy.org/doc/2.5/reference/generated/numpy.char.asarray.html#numpy.char.asarray "(numpyref에서)")(obj[, itemsize, unicode, order]) | 입력을 [`chararray`](https://numpy.org/doc/2.5/reference/generated/numpy.char.chararray.html#numpy.char.chararray "(numpyref에서)")로 변환하며, 필요한 경우에만 데이터를 복사합니다. |
| [`chararray`](https://numpy.org/doc/2.5/reference/generated/numpy.char.chararray.html#numpy.char.chararray "(numpyref에서)")(shape[, itemsize, unicode, ...]) | 문자열 및 유니코드 값의 배열에 대한 편리한 뷰를 제공합니다. |
