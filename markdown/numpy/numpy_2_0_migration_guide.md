<!-- 원문: https://numpy.org/doc/stable/numpy_2_0_migration_guide.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NumPy 2.0 마이그레이션 안내서

이 문서는 코드가 NumPy 2.0에서 동작하도록 업데이트하는 방법에 대한 지침을 담고 있습니다. NumPy의 Python API와 C API의 변경 사항을 다룹니다.

참고

NumPy 2.0은 바이너리 호환성도 깨뜨린다는 점에 유의하세요. NumPy의 C API에 의존하는 Python 패키지의 바이너리를 배포한다면 [NumPy 2.0-specific advice](https://numpy.org/doc/2.5/dev/depending_on_numpy.html#numpy-2-abi-handling "(numpyref에서)")을 참고하세요.

## Ruff 플러그인

2.0 릴리스 노트와 이 마이그레이션 안내서에서 다루는 많은 변경 사항은 전용 [Ruff](https://docs.astral.sh/ruff/) 규칙인 [NPY201](https://docs.astral.sh/ruff/rules/numpy2-deprecation/) 규칙을 사용해 다운스트림 코드에 자동으로 적용할 수 있습니다.

`ruff>=0.4.8`을 설치하고 `pyproject.toml`에 `NPY201` 규칙을 추가해야 합니다:

```python
[tool.ruff.lint]
select = ["NPY201"]
```

명령줄에서 직접 NumPy 2.0 규칙을 적용할 수도 있습니다:

```python
$ ruff check path/to/code/ --select NPY201
```

## NumPy 데이터 타입 승격의 변경 사항

NumPy 2.0은 [NEP 50](https://numpy.org/neps/nep-0050-scalar-promotion.html)에 따라 승격(서로 다른 데이터 타입을 결합한 결과)을 변경합니다. 이 변경에 대한 자세한 내용은 NEP를 참고하세요. NEP에는 변경 예시 표와 하위 호환성 절이 포함되어 있습니다.

하위 호환성에 가장 큰 영향을 주는 변경은 이제 스칼라의 정밀도가 일관되게 보존된다는 것입니다. 두 가지 예는 다음과 같습니다.

- `np.float32(3) + 3.`은 이전에는 float64를 반환했지만 이제 float32를 반환합니다.
- `np.array([3], dtype=np.float32) + np.float64(3)`은 이제 float64 배열을 반환합니다. (스칼라의 더 높은 정밀도가 무시되지 않습니다.)

부동소수점 값의 경우, 스칼라로 작업할 때 정밀도가 더 낮은 결과로 이어질 수 있습니다. 정수의 경우 오류나 오버플로가 발생할 수 있습니다.

이를 해결하려면 명시적으로 캐스팅할 수 있습니다. `int()`, `float()`, `numpy_scalar.item()`을 통해 Python 스칼라로 작업하도록 보장하는 것도 좋은 해결책인 경우가 매우 많습니다.

변경된 부분을 추적하려면 변경된 동작에 대해 경고를 내도록 활성화할 수 있습니다(트레이스백을 얻기 위해 오류로 발생시키려면 `warnings.simplefilter`를 사용하세요):

```python
np._set_promotion_state("weak_and_warn")
```

이는 테스트할 때 유용합니다. 안타깝게도 이를 실행하면 실제로는 관련이 없는 많은 변경이 표시될 수 있습니다.

## Windows 기본 정수

NumPy가 사용하는 기본 정수는 이제 모든 64비트 시스템에서 64비트입니다(32비트 시스템에서는 32비트). Python 2와 관련된 역사적인 이유로 이전에는 C의 `long` 타입과 동등했습니다. 이제 기본 정수는 `np.intp`와 동등합니다.

대부분의 최종 사용자는 이 변경의 영향을 받지 않을 것입니다. 일부 연산은 더 많은 메모리를 사용하지만, 일부 연산은 실제로 더 빨라질 수도 있습니다. 컴파일 언어로 작성된 라이브러리를 호출할 때 문제가 생기면 명시적으로 `long`으로 캐스팅하는 것이 도움이 될 수 있습니다. 예를 들면 `arr = arr.astype("long", copy=False)`와 같습니다.

C, Cython 또는 비슷한 언어로 작성된 컴파일된 코드와 인터페이스하는 라이브러리는, C 쪽에서 `long`이나 이에 해당하는 타입을 사용한다면 사용자 입력을 수용하기 위해 업데이트가 필요할 수 있습니다. 이 경우 `intp`를 사용하고 사용자 입력을 캐스팅하거나, (NumPy 1.x도 더 잘 지원하기 위해) `long`과 `intp`를 모두 지원하는 것이 좋습니다. C나 Cython에서 새 정수 배열을 생성할 때, 새로운 `NPY_DEFAULT_INT` 매크로는 NumPy 버전에 따라 `NPY_LONG` 또는 `NPY_INTP`로 평가됩니다.

NumPy random API는 이 변경의 영향을 받지 않는다는 점에 유의하세요.

## C-API 변경 사항

일부 정의는 오래되었거나 유지 관리할 수 없어서 제거되거나 대체되었습니다. 일부 새로운 API 정의는 NumPy 2.0과 NumPy 1.x에서 런타임에 다르게 평가됩니다. 일부(예: `NPY_DEFAULT_INT`)는 `numpy/_core/include/numpy/npy_2_compat.h`에 정의되어 있으며, NumPy 1.x에 대해 컴파일할 때 이 정의를 사용할 수 있도록 이 파일의 전체나 일부를 코드에 포함(vendoring)할 수 있습니다.

필요하다면 `PyArray_RUNTIME_VERSION >= NPY_2_0_API_VERSION`을 사용해 NumPy 1.x와 2.0에서 서로 다른 동작을 명시적으로 구현할 수 있습니다. (호환성 헤더는 이러한 사용과 호환되는 방식으로 이를 정의합니다.)

여기에 추가 우회 방법이 필요하면 알려 주세요.

### `PyArray_Descr` 구조체가 변경되었습니다

가장 영향이 큰 C-API 변경 사항 중 하나는 `PyArray_Descr` 구조체가 이제 더 불투명(opaque)해졌다는 것입니다. 이를 통해 추가 플래그를 더하고 itemsize가 `int`의 크기에 제한되지 않게 하며, 앞으로 구조화된 dtype을 개선하고 새로운 dtype에 그 필드의 부담을 주지 않을 수 있습니다.

타입 번호와 그 밖의 초기 필드만 사용하는 코드는 영향을 받지 않습니다. 대부분의 코드는 주로 `->elsize` 필드에 접근할 것으로 기대합니다. dtype/디스크립터 자체가 배열에 연결되어 있는 경우(예: `arr->descr->elsize`)에는 이를 `PyArray_ITEMSIZE(arr)`로 바꾸는 것이 가장 좋습니다.

그렇게 할 수 없는 곳에서는 새로운 접근자 함수가 필요합니다.

- `PyDataType_ELSIZE`와 `PyDataType_SET_ELSIZE`(결과가 이제 `int`가 아니라 `npy_intp`라는 점에 유의하세요).
- `PyDataType_ALIGNMENT`
- `PyDataType_FIELDS`, `PyDataType_NAMES`, `PyDataType_SUBARRAY`
- `PyDataType_C_METADATA`

Cython 코드는 Cython 3을 사용해야 하며, 이 경우 변경 사항이 투명하게 처리됩니다. (NumPy 2만을 대상으로 컴파일할 때는 elsize와 alignment에 대해 구조체 접근을 사용할 수 있습니다.)

이러한 새 접근자를 사용하면서 1.x와 2.x 모두로 컴파일하려면, 안타깝게도 다음과 같은 매크로를 통해 로컬에서 정의하거나:

```python
#if NPY_ABI_VERSION < 0x02000000
  #define PyDataType_ELSIZE(descr) ((descr)->elsize)
#endif
```

코드베이스에 `npy2_compat.h`를 추가하고 NumPy 1.x로 컴파일할 때 명시적으로 포함해야 합니다(새로운 API이기 때문입니다). 이 파일을 포함해도 NumPy 2에는 아무런 영향이 없습니다.

도움이 필요하거나 제공된 함수로 충분하지 않다면 주저하지 말고 NumPy 이슈를 열어 주세요.

**사용자 정의 DType:** 기존 사용자 정의 dtype은 이제 [`PyArray_DescrProto`](https://numpy.org/doc/2.5/reference/c-api/types-and-structures.html#c.PyArray_DescrProto "(numpyref에서)")를 사용해 dtype을 정의하고 코드를 약간 수정해야 합니다. [`PyArray_RegisterDataType`](https://numpy.org/doc/2.5/reference/c-api/array.html#c.PyArray_RegisterDataType "(numpyref에서)")의 참고 사항을 보세요.

### `import_array()`가 필요한 헤더로 옮겨진 기능

이전에 `ndarraytypes.h`만 포함했다면, 일부 기능을 더 이상 사용할 수 없고 `ndarrayobject.h`나 비슷한 헤더를 포함해야 한다는 것을 알게 될 수 있습니다. NumPy 1.x로 컴파일할 때 새 정의를 사용할 수 있도록 `npy_2_compat.h`를 자신의 코드베이스에 포함(vendoring)할 때도 이 include가 필요합니다.

이전에는 임포트가 필요하지 않았던 기능은 다음과 같습니다.

- dtype 플래그에 접근하는 함수: `PyDataType_FLAGCHK`, `PyDataType_REFCHK` 및 관련된 `NPY_BEGIN_THREADS_DESCR`.
- `PyArray_GETITEM`과 `PyArray_SETITEM`.

경고

`npy_2_compat.h` 헤더를 사용할 때 전체 NumPy API에 접근할 수 있도록 `import_array()` 메커니즘을 사용하는 것이 중요합니다. 대부분의 경우 확장 모듈이 이미 이를 호출하고 있을 것입니다. 그렇지 않은 경우를 위해, NumPy API가 임포트되도록 보장하는 권장 방법으로 `PyArray_ImportNumPyAPI()`를 추가했습니다. 이 함수는 여러 번 호출해도 가벼우므로 (모듈 임포트 시점에 설정하는 것을 피하고 싶다면) 필요한 곳 어디에나 넣을 수 있습니다.

### 최대 차원 수 증가

최대 차원 수(및 인수 개수)가 64로 증가했습니다. 이는 `NPY_MAXDIMS`와 `NPY_MAXARGS` 매크로에 영향을 줍니다. 이들의 사용을 검토해 보는 것이 좋으며, 향후 NumPy 버전에서 차원 수에 대한 이 제한을 제거할 수 있도록 이러한 매크로(특히 `NPY_MAXARGS`)를 사용하지 않기를 일반적으로 권장합니다.

`NPY_MAXDIMS`는 `PyArray_AxisConverter`를 포함한 C-API에서 `axis=None`을 알리는 데에도 사용되었습니다. 이제 후자는 축으로 `-2147483648`(가장 작은 정수 값)을 반환합니다. 다른 함수에서는 `AxisError: axis 64 is out of bounds for array of dimension` 오류가 발생할 수 있으며, 이 경우 `NPY_MAXDIMS` 대신 `NPY_RAVEL_AXIS`를 전달해야 합니다. `NPY_RAVEL_AXIS`는 `npy_2_compat.h` 헤더에 정의되어 있으며 런타임에 따라 달라집니다(NumPy 1.x에서는 32로, NumPy 2.x에서는 `-2147483648`로 매핑됩니다).

### 복소수 타입 - 기반 타입 변경

모든 복소수 타입의 기반 C 타입이 네이티브 C99 타입을 사용하도록 변경되었습니다. 이러한 타입의 메모리 레이아웃은 NumPy 1.x에서 사용된 타입과 동일하게 유지되지만, (`c.real`이나 `c.imag` 같은) 직접 필드 접근이 더 이상 가능하지 않으므로 API는 약간 다릅니다.

복소수의 실수부나 허수부를 가져올 때는 함수 `npy_creal`과 `npy_cimag`(및 이에 대응하는 float와 long double 변형)를 사용하는 것이 좋습니다. 이 함수들은 NumPy 1.x와 NumPy 2.x 모두에서 동작하기 때문입니다. 실수부나 허수부를 설정하기 위해 새 함수 `npy_csetreal`과 `npy_csetimag`가 호환성 매크로 `NPY_CSETREAL` 및 `NPY_CSETIMAG`(및 이에 대응하는 float와 long double 변형)와 함께 추가되었습니다.

C++에서는 기반 타입이 여전히 구조체입니다(위의 내용은 모두 그대로 유효합니다).

이는 Cython에 영향을 줍니다. NumPy 타입을 사용해 작성된 C 코드와 인터페이스해야 하는 경우가 아니라면, NumPy 타입 `npy_cfloat` 등이 아니라 항상 네이티브 typedef인 `cfloat_t`, `cdouble_t`, `clongdouble_t`를 사용하는 것이 좋습니다. (네이티브 typedef를 사용하면) `c.real`과 `c.imag` 어트리뷰트를 사용하는 cython 코드를 여전히 작성할 수 있지만, Cython의 c++ 모드에서는 더 이상 제자리 연산자 `c.imag += 1`을 사용할 수 없습니다.

이제 NumPy 2가 `complex.h`를 포함하므로, `I`라는 이름의 변수를 사용하는 코드에서는 다음과 같은 오류가 나타날 수 있습니다

이제 `I`라는 이름을 사용하려면 `#undef I`가 필요합니다.

참고

NumPy 2.0.1에는 아직 `complex.h`를 포함하지 않는 사용자를 돕기 위해 `#undef I`가 잠시 포함되었습니다.

## 네임스페이스 변경 사항

NumPy 2.0에서는 불필요하거나 오래된 기능을 제거하고 NumPy의 어느 부분이 비공개로 간주되는지 명확히 하여 NumPy 네임스페이스를 더 사용자 친화적으로 만들기 위해, 특정 함수와 모듈, 상수가 옮겨지거나 제거되었습니다. 마이그레이션에 대한 안내는 아래 표를 참고하세요. 대부분의 변경은 하위 호환되는 대안으로 바꾸는 것을 의미합니다.

자세한 내용은 [NEP52](https://numpy.org/neps/nep-0052-python-api-cleanup.html)를 참고하세요.

### 주 네임스페이스

주 `np` 네임스페이스의 멤버 약 100개가 사용 중단되거나, 제거되거나, 새로운 위치로 옮겨졌습니다. 이는 혼란스러움을 줄이고 주어진 어트리뷰트에 접근하는 방법을 하나로 확립하기 위한 것이었습니다. 아래 표는 제거된 멤버를 보여 줍니다.

| 제거된 멤버 | 마이그레이션 지침 |
| --- | --- |
| add_docstring | `np.lib.add_docstring`으로 계속 사용할 수 있습니다. |
| add_newdoc | `np.lib.add_newdoc`으로 계속 사용할 수 있습니다. |
| add_newdoc_ufunc | 내부 함수이며 대체할 것이 없습니다. |
| alltrue | 대신 `np.all`을 사용하세요. |
| asfarray | 대신 float dtype과 함께 `np.asarray`를 사용하세요. |
| byte_bounds | 이제 `np.lib.array_utils.byte_bounds`로 사용할 수 있습니다 |
| cast | 대신 `np.asarray(arr, dtype=dtype)`을 사용하세요. |
| cfloat | 대신 `np.complex128`을 사용하세요. |
| charrarray | `np.char.chararray`로 계속 사용할 수 있습니다. |
| clongfloat | 대신 `np.clongdouble`을 사용하세요. |
| compare_chararrays | `np.char.compare_chararrays`로 계속 사용할 수 있습니다. |
| compat | Python 2를 더 이상 지원하지 않으므로 대체할 것이 없습니다. |
| complex_ | 대신 `np.complex128`을 사용하세요. |
| cumproduct | 대신 `np.cumprod`를 사용하세요. |
| DataSource | `np.lib.npyio.DataSource`로 계속 사용할 수 있습니다. |
| deprecate | `warnings.warn`으로 직접 `DeprecationWarning`을 내거나 `typing.deprecated`를 사용하세요. |
| deprecate_with_doc | `warnings.warn`으로 직접 `DeprecationWarning`을 내거나 `typing.deprecated`를 사용하세요. |
| disp | 대신 자체 출력 함수를 사용하세요. |
| fastCopyAndTranspose | 대신 `arr.T.copy()`를 사용하세요. |
| find_common_type | 대신 `numpy.promote_types`나 `numpy.result_type`을 사용하세요. `scalar_types` 인수의 의미론을 얻으려면 `numpy.result_type`을 사용하고 Python 값 `0`, `0.0` 또는 `0j`를 전달하세요. |
| format_parser | `np.rec.format_parser`로 계속 사용할 수 있습니다. |
| get_array_wrap |  |
| float_ | 대신 `np.float64`를 사용하세요. |
| geterrobj | 대신 np.errstate 컨텍스트 관리자를 사용하세요. |
| Inf | 대신 `np.inf`를 사용하세요. |
| Infinity | 대신 `np.inf`를 사용하세요. |
| infty | 대신 `np.inf`를 사용하세요. |
| issctype | 대신 `issubclass(rep, np.generic)`을 사용하세요. |
| issubclass_ | 대신 내장 `issubclass`를 사용하세요. |
| issubsctype | 대신 `np.issubdtype`을 사용하세요. |
| mat | 대신 `np.asmatrix`를 사용하세요. |
| maximum_sctype | 대신 특정 dtype을 사용하세요. 암묵적인 메커니즘에 의존하지 말고 코드에서 해당 종류의 가장 큰 dtype을 명시적으로 선택해야 합니다. |
| NaN | 대신 `np.nan`을 사용하세요. |
| nbytes | 대신 `np.dtype(<dtype>).itemsize`를 사용하세요. |
| NINF | 대신 `-np.inf`를 사용하세요. |
| NZERO | 대신 `-0.0`을 사용하세요. |
| longcomplex | 대신 `np.clongdouble`을 사용하세요. |
| longfloat | 대신 `np.longdouble`을 사용하세요. |
| lookfor | NumPy 문서를 직접 검색하세요. |
| obj2sctype | 대신 `np.dtype(obj).type`을 사용하세요. |
| PINF | 대신 `np.inf`를 사용하세요. |
| product | 대신 `np.prod`를 사용하세요. |
| PZERO | 대신 `0.0`을 사용하세요. |
| recfromcsv | 대신 쉼표 구분자와 함께 `np.genfromtxt`를 사용하세요. |
| recfromtxt | 대신 `np.genfromtxt`를 사용하세요. |
| round_ | 대신 `np.round`를 사용하세요. |
| safe_eval | 대신 `ast.literal_eval`을 사용하세요. |
| sctype2char | 대신 `np.dtype(obj).char`를 사용하세요. |
| sctypes | 대신 dtype에 명시적으로 접근하세요. |
| seterrobj | 대신 np.errstate 컨텍스트 관리자를 사용하세요. |
| set_numeric_ops | 일반적인 경우에는 `PyUFunc_ReplaceLoopBySignature`를 사용하세요. ndarray 서브클래스의 경우 `__array_ufunc__` 메서드를 정의하고 관련 ufunc을 재정의하세요. |
| set_string_function | NumPy 객체의 사용자 정의 출력에는 대신 formatter와 함께 `np.set_printoptions`를 사용하세요. |
| singlecomplex | 대신 `np.complex64`를 사용하세요. |
| string_ | 대신 `np.bytes_`를 사용하세요. |
| sometrue | 대신 `np.any`를 사용하세요. |
| source | 대신 `inspect.getsource`를 사용하세요. |
| tracemalloc_domain | 이제 `np.lib`에서 사용할 수 있습니다. |
| unicode_ | 대신 `np.str_`을 사용하세요. |
| who | 대신 IDE 변수 탐색기나 `locals()`를 사용하세요. |

사용하던 항목이 `2.0`에서 제거되었는데 표에 없다면, 그것은 비공개 멤버였다는 뜻입니다. 기존 API를 사용하거나, 그렇게 할 수 없는 경우 제거된 항목의 복원을 요청해 주세요.

다음 표는 `2.0` 이후의 릴리스에서 제거될 사용 중단된 멤버를 보여 줍니다.

| 사용 중단된 멤버 | 마이그레이션 지침 |
| --- | --- |
| in1d | 대신 `np.isin`을 사용하세요. |
| row_stack | 대신 `np.vstack`을 사용하세요(`row_stack`은 `vstack`의 별칭이었습니다). |
| trapz | 대신 `np.trapezoid`나 `scipy.integrate` 함수를 사용하세요. |

마지막으로 일련의 내부 enum이 제거되었습니다. 다운스트림 라이브러리에서 사용되지 않았으므로 대체 방법에 대한 정보는 제공하지 않습니다.

[`FLOATING_POINT_SUPPORT`, `FPE_DIVIDEBYZERO`, `FPE_INVALID`, `FPE_OVERFLOW`,
`FPE_UNDERFLOW`, `UFUNC_BUFSIZE_DEFAULT`, `UFUNC_PYVALS_NAME`, `CLIP`, `WRAP`,
`RAISE`, `BUFSIZE`, `ALLOW_THREADS`, `MAXDIMS`, `MAY_SHARE_EXACT`,
`MAY_SHARE_BOUNDS`]

### numpy.lib 네임스페이스

`np.lib`에서 사용할 수 있는 함수 대부분은 주 네임스페이스에도 있으며, 그곳이 함수의 기본 위치입니다. 각 공개 함수에 접근하는 방법을 명확히 하기 위해, `np.lib`는 이제 비어 있으며 소수의 특수한 하위 모듈과 클래스, 함수만 담고 있습니다.

- `array_utils`, `format`, `introspect`, `mixins`, `npyio`, `scimath`, `stride_tricks` 하위 모듈,
- `Arrayterator`와 `NumpyVersion` 클래스,
- `add_docstring`과 `add_newdoc` 함수,
- `tracemalloc_domain` 상수.

`np.lib`의 어트리뷰트에 접근할 때 `AttributeError`가 발생하면 주 `np` 네임스페이스에서 접근해 보아야 합니다. 항목이 주 네임스페이스에도 없다면 비공개 멤버를 사용하고 있는 것입니다. 기존 API를 사용하거나, 그렇게 할 수 없는 경우 제거된 항목의 복원을 요청해 주세요.

### numpy.core 네임스페이스

`np.core` 네임스페이스는 이제 공식적으로 비공개이며 `np._core`로 이름이 바뀌었습니다. 사용자는 `_core`에서 멤버를 직접 가져와서는 안 되며, 대신 주 네임스페이스를 사용해 해당 어트리뷰트에 접근해야 합니다. 사용 중단 기간 정책을 따르는 공개 모듈과 달리, `_core` 모듈의 구성은 앞으로 예고 없이 바뀔 수 있습니다. 항목이 주 네임스페이스에도 없다면 기존 API를 사용하거나, 그렇게 할 수 없는 경우 제거된 항목의 복원을 요청해 주세요.

### ndarray와 스칼라 메서드

`np.ndarray`와 `np.generic` 스칼라 클래스에서 몇 가지 메서드가 제거되었습니다. 아래 표는 제거된 멤버를 대체하는 방법을 제공합니다.

| 만료된 멤버 | 마이그레이션 지침 |
| --- | --- |
| newbyteorder | 대신 `arr.view(arr.dtype.newbyteorder(order))`를 사용하세요. |
| ptp | 대신 `np.ptp(arr, ...)`를 사용하세요. |
| setitem | 대신 `arr[index] = value`를 사용하세요. |

### numpy.strings 네임스페이스

대부분의 문자열 연산이 ufunc으로 구현된 새로운 [`numpy.strings`](https://numpy.org/doc/2.5/reference/routines.strings.html#module-numpy.strings "(numpyref에서)") 네임스페이스가 만들어졌습니다. 이전 [`numpy.char`](https://numpy.org/doc/2.5/reference/routines.char.html#module-numpy.char "(numpyref에서)") 네임스페이스는 여전히 사용할 수 있으며, 가능한 곳에서는 더 나은 성능을 위해 새 ufunc을 사용합니다. 앞으로는 [`strings`](https://numpy.org/doc/2.5/reference/routines.strings.html#module-numpy.strings "(numpyref에서)") 함수를 사용하는 것이 좋습니다. [`char`](https://numpy.org/doc/2.5/reference/routines.char.html#module-numpy.char "(numpyref에서)") 네임스페이스는 향후 사용 중단될 수 있습니다.

## 기타 변경 사항

### 피클 파일에 대한 참고 사항

NumPy 2.0은 NumPy 1.26으로 만든 피클 파일을 불러올 수 있도록 설계되었으며, 그 반대도 마찬가지입니다. 1.25 이하 버전에서 NumPy 2.0 피클 파일을 불러오면 예외가 발생합니다.

### `copy` 키워드의 변경 사항에 적응하기

[`asarray`](https://numpy.org/doc/2.5/reference/generated/numpy.asarray.html#numpy.asarray "(numpyref에서)"), [`array`](https://numpy.org/doc/2.5/reference/generated/numpy.array.html#numpy.array "(numpyref에서)"), [`ndarray.__array__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__array__.html#numpy.ndarray.__array__ "(numpyref에서)")의 copy 키워드 동작 변경으로 다음과 같은 변경이 필요할 수 있습니다.

- `np.array(..., copy=False)`를 사용하는 코드는 대부분 `np.asarray(...)`로 바꿀 수 있습니다. 오래된 코드에서는 기본 `np.asarray`의 필요 시 복사 동작보다 오버헤드가 적었기 때문에 `np.array`를 이렇게 사용하는 경향이 있었습니다. 이는 더 이상 사실이 아니며 `np.asarray`가 권장되는 함수입니다.
- NumPy 1.x 및 2.x와 호환되는 방식으로 “필요하면 복사”를 의미하는 `None`/`False`를 명시적으로 전달해야 하는 코드의 경우, 방법의 예로 [scipy#20172](https://github.com/scipy/scipy/pull/20172)를 참고하세요.
- NumPy가 아닌 배열 유사 객체의 모든 `__array__` 메서드에는 `dtype=None`과 `copy=None` 키워드를 시그니처에 추가해야 합니다. 이는 이전 NumPy 버전에서도 동작합니다(다만 이전 numpy 버전은 `copy` 키워드를 전달하지 않습니다). `__array__` 시그니처에 키워드를 추가하면 다음과 같이 동작해야 합니다.

  - `copy=True`이면 `dtype` 값에 관계없이 항상 새 사본을 반환하고,
  - `copy=None`이면 필요한 경우(예를 들어 `dtype` 때문에) 사본을 만들며,
  - `copy=False`이면 절대로 사본을 만들어서는 안 됩니다. numpy 배열을 반환하거나 `dtype`을 충족하기 위해 사본이 필요하면 예외(`ValueError`)를 발생시킵니다.

### numpy 버전에 따라 달라지는 코드 작성하기

`numpy` 버전에 따라 명시적으로 분기하는 코드를 작성해야 하는 경우는 꽤 드물어야 합니다. 대부분의 경우 1.x와 2.0에 동시에 호환되도록 코드를 다시 작성할 수 있습니다. 그러나 필요하다면 [`numpy.lib.NumpyVersion`](https://numpy.org/doc/2.5/reference/generated/numpy.lib.NumpyVersion.html#numpy.lib.NumpyVersion "(numpyref에서)")을 사용하는 다음 코드 패턴을 권장합니다:

```python
# example with AxisError, which is no longer available in
# the main namespace in 2.0, and not available in the
# `exceptions` namespace in <1.25.0 (example uses <2.0.0b1
# for illustrative purposes):
if np.lib.NumpyVersion(np.__version__) >= '2.0.0b1':
    from numpy.exceptions import AxisError
else:
    from numpy import AxisError
```

이 패턴은 NumPy 릴리스 후보를 포함해 올바르게 동작하며, 이는 2.0.0 릴리스 기간에 중요합니다.
