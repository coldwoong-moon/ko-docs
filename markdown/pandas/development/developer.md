<!-- 원문: https://pandas.pydata.org/docs/development/developer.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 개발자

이 절에서는 pandas의 다운스트림 응용에 초점을 맞춥니다.

## pandas DataFrame 객체를 Apache Parquet 형식으로 저장하기

[Apache Parquet](https://github.com/apache/parquet-format) 형식은 파일 수준과 열 수준에서 키-값 메타데이터를 제공하며, 이는 Parquet 파일의 푸터에 저장됩니다.

```shell
5: optional list<KeyValue> key_value_metadata
```

여기서 `KeyValue`는 다음과 같습니다.

```shell
struct KeyValue {
  1: required string key
  2: optional string value
}
```

`pandas.DataFrame`을 충실하게 재구성할 수 있도록 `FileMetaData`에 `pandas` 메타데이터 키를 저장하며, 값은 다음과 같이 저장합니다.

```text
{'index_columns': [<descr0>, <descr1>, ...],
 'column_indexes': [<ci0>, <ci1>, ..., <ciN>],
 'columns': [<c0>, <c1>, ...],
 'pandas_version': $VERSION,
 'creator': {
   'library': $LIBRARY,
   'version': $LIBRARY_VERSION
 }}
```

`'index_columns'` 필드의 “디스크립터” 값 `<descr0>`은 (열을 가리키는) 문자열이거나 아래에서 설명하는 값을 가진 딕셔너리입니다.

`<c0>`/`<ci0>` 등은 *인덱스 열을 포함해* 각 열의 메타데이터를 담은 딕셔너리입니다. JSON 형식은 다음과 같습니다.

```text
{'name': column_name,
 'field_name': parquet_column_name,
 'pandas_type': pandas_type,
 'numpy_type': numpy_type,
 'metadata': metadata}
```

자세한 명세는 아래를 참고하세요.

### 인덱스 메타데이터 디스크립터

`RangeIndex`는 직렬화하지 않고 메타데이터로만 저장할 수 있습니다. 이에 대한 디스크립터 형식은 다음과 같습니다.

```python
index = pd.RangeIndex(0, 10, 2)
{
    "kind": "range",
    "name": index.name,
    "start": index.start,
    "stop": index.stop,
    "step": index.step,
}
```

다른 인덱스 타입은 DataFrame의 다른 열과 함께 데이터 열로 직렬화해야 합니다. 이들의 메타데이터는 데이터 열에서 필드의 이름을 나타내는 문자열이며, 예를 들면 `'__index_level_0__'`입니다.

인덱스의 `name` 어트리뷰트가 None이 아니고 그 값과 이름이 같은 다른 열이 없으면 `index.name` 값을 디스크립터로 사용할 수 있습니다. 그렇지 않으면(이름 없는 인덱스와 다른 열 이름과 충돌하는 이름을 가진 인덱스) `__index_level_\d+__` 패턴과 일치하는 구별용 이름을 사용해야 합니다. 이름 있는 인덱스가 데이터 열인 경우 `name` 어트리뷰트는 항상 위와 같이 열 디스크립터에 저장됩니다.

### 열 메타데이터

`pandas_type`은 열의 논리 타입이며 다음 중 하나입니다.

- 불리언: `'bool'`
- 정수: `'int8', 'int16', 'int32', 'int64', 'uint8', 'uint16', 'uint32', 'uint64'`
- 부동소수점: `'float16', 'float32', 'float64'`
- 날짜와 시간 타입: `'datetime', 'datetimetz', 'timedelta'`
- 문자열: `'unicode', 'bytes'`
- 범주형: `'categorical'`
- 그 밖의 Python 객체: `'object'`

`numpy_type`은 열의 물리적 저장 타입이며, 데이터를 담은 기반 NumPy 배열의 `str(dtype)` 결과입니다. 따라서 `datetimetz`에서는 `datetime64[ns]`이고, 범주형에서는 지원하는 정수 범주형 타입 중 무엇이든 될 수 있습니다.

`metadata` 필드는 다음 경우를 제외하면 `None`입니다.

- `datetimetz`: `{'timezone': zone, 'unit': 'ns'}`, 예: `{'timezone', 'America/New_York', 'unit': 'ns'}`. `'unit'`은 선택 사항이며 생략하면 나노초로 가정합니다.
- `categorical`: `{'num_categories': K, 'ordered': is_ordered, 'type': $TYPE}`

  - 여기서 `'type'`은 선택 사항이며, 중첩된 pandas 타입 명세가 될 수 있습니다(단, 범주형은 안 됩니다)
- `unicode`: `{'encoding': encoding}`

  - 인코딩은 선택 사항이며 없으면 UTF-8입니다
- `object`: `{'encoding': encoding}`. 객체를 직렬화해 `BYTE_ARRAY` Parquet 열에 저장할 수 있습니다. 인코딩은 다음 중 하나일 수 있습니다.

  - `'pickle'`
  - `'bson'`
  - `'json'`
- `timedelta`: `{'unit': 'ns'}`. `'unit'`은 선택 사항이며 생략하면 나노초로 가정합니다. 이 메타데이터는 전체가 선택 사항입니다

이 외의 타입에서는 `'metadata'` 키를 생략할 수 있습니다. 구현체는 키가 없으면 `None`으로 가정할 수 있습니다.

완전한 형태의 메타데이터 예는 다음과 같습니다.

```text
{'index_columns': ['__index_level_0__'],
 'column_indexes': [
     {'name': None,
      'field_name': 'None',
      'pandas_type': 'unicode',
      'numpy_type': 'object',
      'metadata': {'encoding': 'UTF-8'}}
 ],
 'columns': [
     {'name': 'c0',
      'field_name': 'c0',
      'pandas_type': 'int8',
      'numpy_type': 'int8',
      'metadata': None},
     {'name': 'c1',
      'field_name': 'c1',
      'pandas_type': 'bytes',
      'numpy_type': 'object',
      'metadata': None},
     {'name': 'c2',
      'field_name': 'c2',
      'pandas_type': 'categorical',
      'numpy_type': 'int16',
      'metadata': {'num_categories': 1000, 'ordered': False}},
     {'name': 'c3',
      'field_name': 'c3',
      'pandas_type': 'datetimetz',
      'numpy_type': 'datetime64[ns]',
      'metadata': {'timezone': 'America/Los_Angeles'}},
     {'name': 'c4',
      'field_name': 'c4',
      'pandas_type': 'object',
      'numpy_type': 'object',
      'metadata': {'encoding': 'pickle'}},
     {'name': None,
      'field_name': '__index_level_0__',
      'pandas_type': 'int64',
      'numpy_type': 'int64',
      'metadata': None}
 ],
 'pandas_version': '1.4.0',
 'creator': {
   'library': 'pyarrow',
   'version': '0.13.0'
 }}
```
