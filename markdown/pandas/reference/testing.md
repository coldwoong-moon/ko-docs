<!-- 원문: https://pandas.pydata.org/docs/reference/testing.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 테스트

## 단언 함수

|  |  |
| --- | --- |
| [`testing.assert_frame_equal`](https://pandas.pydata.org/docs/reference/api/pandas.testing.assert_frame_equal.html#pandas.testing.assert_frame_equal "(pandasref에서)")(left, right[, ...]) | left와 right DataFrame이 같은지 확인합니다. |
| [`testing.assert_series_equal`](https://pandas.pydata.org/docs/reference/api/pandas.testing.assert_series_equal.html#pandas.testing.assert_series_equal "(pandasref에서)")(left, right[, ...]) | left와 right Series가 같은지 확인합니다. |
| [`testing.assert_index_equal`](https://pandas.pydata.org/docs/reference/api/pandas.testing.assert_index_equal.html#pandas.testing.assert_index_equal "(pandasref에서)")(left, right[, ...]) | left와 right Index가 같은지 확인합니다. |
| [`testing.assert_extension_array_equal`](https://pandas.pydata.org/docs/reference/api/pandas.testing.assert_extension_array_equal.html#pandas.testing.assert_extension_array_equal "(pandasref에서)")(left, right) | left와 right ExtensionArray가 같은지 확인합니다. |

## 예외와 경고

|  |  |
| --- | --- |
| [`errors.AbstractMethodError`](https://pandas.pydata.org/docs/reference/api/pandas.errors.AbstractMethodError.html#pandas.errors.AbstractMethodError "(pandasref에서)")(class_instance[, ...]) | 추상 메서드에서 NotImplementedError 대신 이 오류를 발생시키세요. |
| [`errors.AttributeConflictWarning`](https://pandas.pydata.org/docs/reference/api/pandas.errors.AttributeConflictWarning.html#pandas.errors.AttributeConflictWarning "(pandasref에서)") | HDFStore를 사용할 때 인덱스 어트리뷰트가 충돌하면 발생하는 경고입니다. |
| [`errors.CategoricalConversionWarning`](https://pandas.pydata.org/docs/reference/api/pandas.errors.CategoricalConversionWarning.html#pandas.errors.CategoricalConversionWarning "(pandasref에서)") | 이터레이터를 사용해 부분적으로 레이블이 지정된 Stata 파일을 읽을 때 발생하는 경고입니다. |
| [`errors.ChainedAssignmentError`](https://pandas.pydata.org/docs/reference/api/pandas.errors.ChainedAssignmentError.html#pandas.errors.ChainedAssignmentError "(pandasref에서)") | 연쇄 할당을 사용해 값을 설정하려고 할 때 발생하는 경고입니다. |
| [`errors.ClosedFileError`](https://pandas.pydata.org/docs/reference/api/pandas.errors.ClosedFileError.html#pandas.errors.ClosedFileError "(pandasref에서)") | 닫힌 HDFStore 파일에 연산을 수행하려고 할 때 발생하는 예외입니다. |
| [`errors.CSSWarning`](https://pandas.pydata.org/docs/reference/api/pandas.errors.CSSWarning.html#pandas.errors.CSSWarning "(pandasref에서)") | css 스타일 변환에 실패하면 발생하는 경고입니다. |
| [`errors.DatabaseError`](https://pandas.pydata.org/docs/reference/api/pandas.errors.DatabaseError.html#pandas.errors.DatabaseError "(pandasref에서)") | 구문이 잘못된 SQL이나 오류를 일으키는 SQL을 실행할 때 발생하는 오류입니다. |
| [`errors.DataError`](https://pandas.pydata.org/docs/reference/api/pandas.errors.DataError.html#pandas.errors.DataError "(pandasref에서)") | 숫자가 아닌 데이터에 연산을 수행할 때 발생하는 예외입니다. |
| [`errors.DtypeWarning`](https://pandas.pydata.org/docs/reference/api/pandas.errors.DtypeWarning.html#pandas.errors.DtypeWarning "(pandasref에서)") | 파일에서 한 열에 서로 다른 dtype이 있는 것을 읽을 때 발생하는 경고입니다. |
| [`errors.DuplicateLabelError`](https://pandas.pydata.org/docs/reference/api/pandas.errors.DuplicateLabelError.html#pandas.errors.DuplicateLabelError "(pandasref에서)") | 연산으로 중복 레이블이 생기게 될 때 발생하는 오류입니다. |
| [`errors.EmptyDataError`](https://pandas.pydata.org/docs/reference/api/pandas.errors.EmptyDataError.html#pandas.errors.EmptyDataError "(pandasref에서)") | `pd.read_csv`에서 빈 데이터 또는 빈 헤더를 만나면 발생하는 예외입니다. |
| [`errors.IncompatibilityWarning`](https://pandas.pydata.org/docs/reference/api/pandas.errors.IncompatibilityWarning.html#pandas.errors.IncompatibilityWarning "(pandasref에서)") | 호환되지 않는 HDF5 파일에 where 조건을 사용하려고 할 때 발생하는 경고입니다. |
| [`errors.IncompatibleFrequency`](https://pandas.pydata.org/docs/reference/api/pandas.errors.IncompatibleFrequency.html#pandas.errors.IncompatibleFrequency "(pandasref에서)") | 빈도가 서로 다른 Period끼리 비교하거나 연산하려고 할 때 발생합니다. |
| [`errors.IndexingError`](https://pandas.pydata.org/docs/reference/api/pandas.errors.IndexingError.html#pandas.errors.IndexingError "(pandasref에서)") | 인덱싱하려고 할 때 차원이 맞지 않으면 발생하는 예외입니다. |
| [`errors.InvalidColumnName`](https://pandas.pydata.org/docs/reference/api/pandas.errors.InvalidColumnName.html#pandas.errors.InvalidColumnName "(pandasref에서)") | 열이 유효하지 않은 stata 이름을 담고 있을 때 to_stata가 발생시키는 경고입니다. |
| [`errors.InvalidComparison`](https://pandas.pydata.org/docs/reference/api/pandas.errors.InvalidComparison.html#pandas.errors.InvalidComparison "(pandasref에서)") | 유효하지 않은 비교를 나타내기 위해 _validate_comparison_value가 발생시키는 예외입니다. |
| [`errors.InvalidIndexError`](https://pandas.pydata.org/docs/reference/api/pandas.errors.InvalidIndexError.html#pandas.errors.InvalidIndexError "(pandasref에서)") | 유효하지 않은 인덱스 키를 사용하려고 할 때 발생하는 예외입니다. |
| [`errors.InvalidVersion`](https://pandas.pydata.org/docs/reference/api/pandas.errors.InvalidVersion.html#pandas.errors.InvalidVersion "(pandasref에서)") | 유효하지 않은 버전이 발견되었습니다. 사용자는 PEP 440을 참고해야 합니다. |
| [`errors.IntCastingNaNError`](https://pandas.pydata.org/docs/reference/api/pandas.errors.IntCastingNaNError.html#pandas.errors.IntCastingNaNError "(pandasref에서)") | NaN이 있는 배열을 정수 타입으로 변환(`astype`)할 때 발생하는 예외입니다. |
| [`errors.LossySetitemError`](https://pandas.pydata.org/docs/reference/api/pandas.errors.LossySetitemError.html#pandas.errors.LossySetitemError "(pandasref에서)") | np.ndarray에 무손실이 아닌 __setitem__을 수행하려고 할 때 발생합니다. |
| [`errors.MergeError`](https://pandas.pydata.org/docs/reference/api/pandas.errors.MergeError.html#pandas.errors.MergeError "(pandasref에서)") | 데이터를 병합할 때 발생하는 예외입니다. |
| [`errors.NoBufferPresent`](https://pandas.pydata.org/docs/reference/api/pandas.errors.NoBufferPresent.html#pandas.errors.NoBufferPresent "(pandasref에서)") | 요청한 버퍼가 없음을 알리기 위해 _get_data_buffer에서 발생하는 예외입니다. |
| [`errors.NullFrequencyError`](https://pandas.pydata.org/docs/reference/api/pandas.errors.NullFrequencyError.html#pandas.errors.NullFrequencyError "(pandasref에서)") | `freq`가 null일 수 없을 때 발생하는 예외입니다. |
| [`errors.NumbaUtilError`](https://pandas.pydata.org/docs/reference/api/pandas.errors.NumbaUtilError.html#pandas.errors.NumbaUtilError "(pandasref에서)") | 지원되지 않는 Numba 엔진 루틴에 대해 발생하는 오류입니다. |
| [`errors.NumExprClobberingError`](https://pandas.pydata.org/docs/reference/api/pandas.errors.NumExprClobberingError.html#pandas.errors.NumExprClobberingError "(pandasref에서)") | 내장 numexpr 이름을 변수 이름으로 사용하려고 할 때 발생하는 예외입니다. |
| [`errors.OptionError`](https://pandas.pydata.org/docs/reference/api/pandas.errors.OptionError.html#pandas.errors.OptionError "(pandasref에서)") | pandas.options에 대해 발생하는 예외입니다. |
| [`errors.OutOfBoundsDatetime`](https://pandas.pydata.org/docs/reference/api/pandas.errors.OutOfBoundsDatetime.html#pandas.errors.OutOfBoundsDatetime "(pandasref에서)") | datetime이 표현할 수 있는 범위를 벗어날 때 발생합니다. |
| [`errors.OutOfBoundsTimedelta`](https://pandas.pydata.org/docs/reference/api/pandas.errors.OutOfBoundsTimedelta.html#pandas.errors.OutOfBoundsTimedelta "(pandasref에서)") | 표현할 수 없는 timedelta 값을 만났을 때 발생합니다. |
| [`errors.PandasChangeWarning`](https://pandas.pydata.org/docs/reference/api/pandas.errors.PandasChangeWarning.html#pandas.errors.PandasChangeWarning "(pandasref에서)") | 예정된 모든 변경에 대해 발생하는 경고입니다. |
| [`errors.Pandas4Warning`](https://pandas.pydata.org/docs/reference/api/pandas.errors.Pandas4Warning.html#pandas.errors.Pandas4Warning "(pandasref에서)") | pandas 4.0에서 시행될 예정인 변경에 대해 발생하는 경고입니다. |
| [`errors.Pandas5Warning`](https://pandas.pydata.org/docs/reference/api/pandas.errors.Pandas5Warning.html#pandas.errors.Pandas5Warning "(pandasref에서)") | pandas 5.0에서 시행될 예정인 변경에 대해 발생하는 경고입니다. |
| [`errors.PandasPendingDeprecationWarning`](https://pandas.pydata.org/docs/reference/api/pandas.errors.PandasPendingDeprecationWarning.html#pandas.errors.PandasPendingDeprecationWarning "(pandasref에서)") | 예정된 변경에 대해 발생하는, PendingDeprecationWarning인 경고입니다. |
| [`errors.PandasDeprecationWarning`](https://pandas.pydata.org/docs/reference/api/pandas.errors.PandasDeprecationWarning.html#pandas.errors.PandasDeprecationWarning "(pandasref에서)") | 예정된 변경에 대해 발생하는, DeprecationWarning인 경고입니다. |
| [`errors.PandasFutureWarning`](https://pandas.pydata.org/docs/reference/api/pandas.errors.PandasFutureWarning.html#pandas.errors.PandasFutureWarning "(pandasref에서)") | 예정된 변경에 대해 발생하는, FutureWarning인 경고입니다. |
| [`errors.ParserError`](https://pandas.pydata.org/docs/reference/api/pandas.errors.ParserError.html#pandas.errors.ParserError "(pandasref에서)") | 파일 내용을 구문 분석하다가 오류를 만났을 때 발생하는 예외입니다. |
| [`errors.ParserWarning`](https://pandas.pydata.org/docs/reference/api/pandas.errors.ParserWarning.html#pandas.errors.ParserWarning "(pandasref에서)") | 기본 'c' 파서를 사용하지 않는 파일을 읽을 때 발생하는 경고입니다. |
| [`errors.PerformanceWarning`](https://pandas.pydata.org/docs/reference/api/pandas.errors.PerformanceWarning.html#pandas.errors.PerformanceWarning "(pandasref에서)") | 성능에 영향을 줄 가능성이 있을 때 발생하는 경고입니다. |
| [`errors.PossibleDataLossError`](https://pandas.pydata.org/docs/reference/api/pandas.errors.PossibleDataLossError.html#pandas.errors.PossibleDataLossError "(pandasref에서)") | 이미 열려 있는 HDFStore 파일을 열려고 할 때 발생하는 예외입니다. |
| [`errors.PossiblePrecisionLoss`](https://pandas.pydata.org/docs/reference/api/pandas.errors.PossiblePrecisionLoss.html#pandas.errors.PossiblePrecisionLoss "(pandasref에서)") | int64를 벗어나거나 int64와 같은 값이 있는 열에 대해 to_stata가 발생시키는 경고입니다. |
| [`errors.PyperclipException`](https://pandas.pydata.org/docs/reference/api/pandas.errors.PyperclipException.html#pandas.errors.PyperclipException "(pandasref에서)") | 클립보드 기능이 지원되지 않을 때 발생하는 예외입니다. |
| [`errors.PyperclipWindowsException`](https://pandas.pydata.org/docs/reference/api/pandas.errors.PyperclipWindowsException.html#pandas.errors.PyperclipWindowsException "(pandasref에서)")(message) | Windows에서 클립보드 기능이 지원되지 않을 때 발생하는 예외입니다. |
| [`errors.SpecificationError`](https://pandas.pydata.org/docs/reference/api/pandas.errors.SpecificationError.html#pandas.errors.SpecificationError "(pandasref에서)") | 함수가 잘못 지정되었을 때 `agg`가 발생시키는 예외입니다. |
| [`errors.UndefinedVariableError`](https://pandas.pydata.org/docs/reference/api/pandas.errors.UndefinedVariableError.html#pandas.errors.UndefinedVariableError "(pandasref에서)")(name[, is_local]) | 정의되지 않은 변수 이름을 사용할 때 `query` 또는 `eval`이 발생시키는 예외입니다. |
| [`errors.UnsortedIndexError`](https://pandas.pydata.org/docs/reference/api/pandas.errors.UnsortedIndexError.html#pandas.errors.UnsortedIndexError "(pandasref에서)") | 사전순으로 정렬(lexsort)되지 않은 MultiIndex를 슬라이싱할 때 발생하는 오류입니다. |
| [`errors.UnsupportedFunctionCall`](https://pandas.pydata.org/docs/reference/api/pandas.errors.UnsupportedFunctionCall.html#pandas.errors.UnsupportedFunctionCall "(pandasref에서)") | 지원되지 않는 numpy 함수를 호출하려고 할 때 발생하는 예외입니다. |
| [`errors.ValueLabelTypeMismatch`](https://pandas.pydata.org/docs/reference/api/pandas.errors.ValueLabelTypeMismatch.html#pandas.errors.ValueLabelTypeMismatch "(pandasref에서)") | 문자열이 아닌 값을 담고 있는 범주 열에 대해 to_stata가 발생시키는 경고입니다. |

## 버그 보고 함수

|  |  |
| --- | --- |
| [`show_versions`](https://pandas.pydata.org/docs/reference/api/pandas.show_versions.html#pandas.show_versions "(pandasref에서)")([as_json]) | 버그 보고에 중요한 유용한 정보를 제공합니다. |

## 테스트 스위트 실행기

|  |  |
| --- | --- |
| [`test`](https://pandas.pydata.org/docs/reference/api/pandas.test.html#pandas.test "(pandasref에서)")([extra_args, run_doctests]) | pytest를 사용해 pandas 테스트 스위트를 실행합니다. |
