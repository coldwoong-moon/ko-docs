<!-- 원문: https://pandas.pydata.org/docs/reference/io.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 입력/출력

참고

개요는 [입출력 도구(텍스트, CSV, HDF5 등)](../user_guide/io.md#io)를 참고하세요.

## 피클링

|  |  |
| --- | --- |
| [`read_pickle`](https://pandas.pydata.org/docs/reference/api/pandas.read_pickle.html#pandas.read_pickle "(pandasref에서)")(filepath_or_buffer[, ...]) | 피클된 pandas 객체(또는 임의의 객체)를 파일에서 로드하고 언피클된 객체를 반환합니다. |
| [`DataFrame.to_pickle`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_pickle.html#pandas.DataFrame.to_pickle "(pandasref에서)")(path, *[, compression, ...]) | 객체를 피클링(직렬화)하여 파일에 저장합니다. |

## 플랫 파일

|  |  |
| --- | --- |
| [`read_table`](https://pandas.pydata.org/docs/reference/api/pandas.read_table.html#pandas.read_table "(pandasref에서)")(filepath_or_buffer, *[, sep, ...]) | 일반적인 구분자로 구분된 파일을 DataFrame으로 읽습니다. |
| [`read_csv`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)")(filepath_or_buffer, *[, sep, ...]) | 쉼표로 구분된 값(csv) 파일을 DataFrame으로 읽습니다. |
| [`DataFrame.to_csv`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_csv.html#pandas.DataFrame.to_csv "(pandasref에서)")([path_or_buf, sep, na_rep, ...]) | 객체를 쉼표로 구분된 값(csv) 파일에 씁니다. |
| [`read_fwf`](https://pandas.pydata.org/docs/reference/api/pandas.read_fwf.html#pandas.read_fwf "(pandasref에서)")(filepath_or_buffer, *[, colspecs, ...]) | 고정 폭 형식의 줄로 이루어진 테이블을 DataFrame으로 읽습니다. |

|  |  |
| --- | --- |
| [`TextFileReader`](https://pandas.pydata.org/docs/reference/api/pandas.io.parsers.TextFileReader.html#pandas.io.parsers.TextFileReader "(pandasref에서)")(f[, engine]) | 구분자로 구분된 텍스트 파일의 청크를 순회하는 이터레이터입니다. |
| [`TextFileReader.read`](https://pandas.pydata.org/docs/reference/api/pandas.io.parsers.TextFileReader.read.html#pandas.io.parsers.TextFileReader.read "(pandasref에서)")([nrows]) | 파일에서 행을 읽어 `DataFrame`으로 만듭니다. |
| [`TextFileReader.get_chunk`](https://pandas.pydata.org/docs/reference/api/pandas.io.parsers.TextFileReader.get_chunk.html#pandas.io.parsers.TextFileReader.get_chunk "(pandasref에서)")([size]) | 파일에서 다음 행 청크를 읽습니다. |
| [`TextFileReader.close`](https://pandas.pydata.org/docs/reference/api/pandas.io.parsers.TextFileReader.close.html#pandas.io.parsers.TextFileReader.close "(pandasref에서)")() | 내부 파일 핸들과 파서 엔진을 닫습니다. |

## 클립보드

|  |  |
| --- | --- |
| [`read_clipboard`](https://pandas.pydata.org/docs/reference/api/pandas.read_clipboard.html#pandas.read_clipboard "(pandasref에서)")([sep, dtype_backend]) | 클립보드에서 텍스트를 읽어 [`read_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)")에 전달합니다. |
| [`DataFrame.to_clipboard`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_clipboard.html#pandas.DataFrame.to_clipboard "(pandasref에서)")(*[, excel, sep]) | 객체를 시스템 클립보드에 복사합니다. |

## Excel

|  |  |
| --- | --- |
| [`read_excel`](https://pandas.pydata.org/docs/reference/api/pandas.read_excel.html#pandas.read_excel "(pandasref에서)")(io[, sheet_name, header, names, ...]) | Excel 파일을 `DataFrame`으로 읽습니다. |
| [`DataFrame.to_excel`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_excel.html#pandas.DataFrame.to_excel "(pandasref에서)")(excel_writer, *[, ...]) | 객체를 Excel 시트에 씁니다. |
| [`ExcelFile`](https://pandas.pydata.org/docs/reference/api/pandas.ExcelFile.html#pandas.ExcelFile "(pandasref에서)")(path_or_buffer[, engine, ...]) | 표 형식 Excel 시트를 DataFrame 객체로 파싱하기 위한 클래스입니다. |
| [`ExcelFile.book`](https://pandas.pydata.org/docs/reference/api/pandas.ExcelFile.book.html#pandas.ExcelFile.book "(pandasref에서)") | Excel 통합 문서를 가져옵니다. |
| [`ExcelFile.sheet_names`](https://pandas.pydata.org/docs/reference/api/pandas.ExcelFile.sheet_names.html#pandas.ExcelFile.sheet_names "(pandasref에서)") | 문서에 있는 시트의 이름입니다. |
| [`ExcelFile.parse`](https://pandas.pydata.org/docs/reference/api/pandas.ExcelFile.parse.html#pandas.ExcelFile.parse "(pandasref에서)")([sheet_name, header, names, ...]) | (사용 중단) 지정한 시트를 DataFrame으로 파싱합니다. |

|  |  |
| --- | --- |
| [`Styler.to_excel`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.to_excel.html#pandas.io.formats.style.Styler.to_excel "(pandasref에서)")(excel_writer[, sheet_name, ...]) | Styler를 Excel 시트에 씁니다. |

|  |  |
| --- | --- |
| [`ExcelWriter`](https://pandas.pydata.org/docs/reference/api/pandas.ExcelWriter.html#pandas.ExcelWriter "(pandasref에서)")(path[, engine, date_format, ...]) | DataFrame 객체를 Excel 시트에 쓰기 위한 클래스입니다. |

## JSON

|  |  |
| --- | --- |
| [`read_json`](https://pandas.pydata.org/docs/reference/api/pandas.read_json.html#pandas.read_json "(pandasref에서)")(path_or_buf, *[, orient, typ, ...]) | JSON 문자열을 pandas 객체로 변환합니다. |
| [`json_normalize`](https://pandas.pydata.org/docs/reference/api/pandas.json_normalize.html#pandas.json_normalize "(pandasref에서)")(data[, record_path, meta, ...]) | 반구조화된 JSON 데이터를 평평한 테이블로 정규화합니다. |
| [`DataFrame.to_json`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_json.html#pandas.DataFrame.to_json "(pandasref에서)")([path_or_buf, orient, ...]) | 객체를 JSON 문자열로 변환합니다. |

|  |  |
| --- | --- |
| [`build_table_schema`](https://pandas.pydata.org/docs/reference/api/pandas.io.json.build_table_schema.html#pandas.io.json.build_table_schema "(pandasref에서)")(data[, index, ...]) | `data`로 Table 스키마를 만듭니다. |

|  |  |
| --- | --- |
| [`JsonReader`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.JsonReader.html#pandas.api.typing.JsonReader "(pandasref에서)")(filepath_or_buffer, orient, typ, ...) | JsonReader는 JSON 파일을 읽기 위한 인터페이스를 제공합니다. |

## HTML

|  |  |
| --- | --- |
| [`read_html`](https://pandas.pydata.org/docs/reference/api/pandas.read_html.html#pandas.read_html "(pandasref에서)")(io, *[, match, flavor, header, ...]) | HTML 테이블을 `DataFrame` 객체의 `list`로 읽습니다. |
| [`DataFrame.to_html`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_html.html#pandas.DataFrame.to_html "(pandasref에서)")([buf, columns, col_space, ...]) | DataFrame을 HTML 테이블로 렌더링합니다. |

|  |  |
| --- | --- |
| [`Styler.to_html`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.to_html.html#pandas.io.formats.style.Styler.to_html "(pandasref에서)")([buf, table_uuid, ...]) | Styler를 HTML-CSS 형식으로 파일, 버퍼 또는 문자열에 씁니다. |

## XML

|  |  |
| --- | --- |
| [`read_xml`](https://pandas.pydata.org/docs/reference/api/pandas.read_xml.html#pandas.read_xml "(pandasref에서)")(path_or_buffer, *[, xpath, ...]) | XML 문서를 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 객체로 읽습니다. |
| [`DataFrame.to_xml`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_xml.html#pandas.DataFrame.to_xml "(pandasref에서)")([path_or_buffer, index, ...]) | DataFrame을 XML 문서로 렌더링합니다. |

## Latex

|  |  |
| --- | --- |
| [`DataFrame.to_latex`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_latex.html#pandas.DataFrame.to_latex "(pandasref에서)")([buf, columns, header, ...]) | 객체를 LaTeX tabular, longtable 또는 중첩 테이블로 렌더링합니다. |

|  |  |
| --- | --- |
| [`Styler.to_latex`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.to_latex.html#pandas.io.formats.style.Styler.to_latex "(pandasref에서)")([buf, column_format, ...]) | Styler를 LaTeX 형식으로 파일, 버퍼 또는 문자열에 씁니다. |

## HDFStore: PyTables (HDF5)

|  |  |
| --- | --- |
| [`read_hdf`](https://pandas.pydata.org/docs/reference/api/pandas.read_hdf.html#pandas.read_hdf "(pandasref에서)")(path_or_buf[, key, mode, errors, ...]) | 저장소에서 읽고, 여기서 연 경우에는 닫습니다. |
| [`HDFStore.put`](https://pandas.pydata.org/docs/reference/api/pandas.HDFStore.put.html#pandas.HDFStore.put "(pandasref에서)")(key, value[, format, index, ...]) | HDFStore에 객체를 저장합니다. |
| [`HDFStore.append`](https://pandas.pydata.org/docs/reference/api/pandas.HDFStore.append.html#pandas.HDFStore.append "(pandasref에서)")(key, value[, format, axes, ...]) | 파일의 Table에 추가합니다. |
| [`HDFStore.append_to_multiple`](https://pandas.pydata.org/docs/reference/api/pandas.HDFStore.append_to_multiple.html#pandas.HDFStore.append_to_multiple "(pandasref에서)")(d, value, selector) | 여러 테이블에 추가합니다. |
| [`HDFStore.get`](https://pandas.pydata.org/docs/reference/api/pandas.HDFStore.get.html#pandas.HDFStore.get "(pandasref에서)")(key) | 파일에 저장된 pandas 객체를 가져옵니다. |
| [`HDFStore.select`](https://pandas.pydata.org/docs/reference/api/pandas.HDFStore.select.html#pandas.HDFStore.select "(pandasref에서)")(key[, where, start, stop, ...]) | 파일에 저장된 pandas 객체를 가져오며, 선택적으로 where 조건을 기준으로 할 수 있습니다. |
| [`HDFStore.select_as_coordinates`](https://pandas.pydata.org/docs/reference/api/pandas.HDFStore.select_as_coordinates.html#pandas.HDFStore.select_as_coordinates "(pandasref에서)")(key[, where, ...]) | 선택 결과를 Index로 반환합니다. |
| [`HDFStore.select_as_multiple`](https://pandas.pydata.org/docs/reference/api/pandas.HDFStore.select_as_multiple.html#pandas.HDFStore.select_as_multiple "(pandasref에서)")(keys[, where, ...]) | 여러 테이블에서 pandas 객체를 가져옵니다. |
| [`HDFStore.select_column`](https://pandas.pydata.org/docs/reference/api/pandas.HDFStore.select_column.html#pandas.HDFStore.select_column "(pandasref에서)")(key, column[, start, ...]) | 테이블에서 단일 열을 반환합니다. |
| [`HDFStore.remove`](https://pandas.pydata.org/docs/reference/api/pandas.HDFStore.remove.html#pandas.HDFStore.remove "(pandasref에서)")(key[, where, start, stop]) | where 조건을 지정하여 pandas 객체를 부분적으로 제거합니다. |
| [`HDFStore.create_table_index`](https://pandas.pydata.org/docs/reference/api/pandas.HDFStore.create_table_index.html#pandas.HDFStore.create_table_index "(pandasref에서)")(key[, columns, ...]) | 테이블에 pytables 인덱스를 만듭니다. |
| [`HDFStore.copy`](https://pandas.pydata.org/docs/reference/api/pandas.HDFStore.copy.html#pandas.HDFStore.copy "(pandasref에서)")(file[, mode, propindexes, ...]) | 기존 저장소를 새 파일에 복사하며, 제자리에서 갱신합니다. |
| [`HDFStore.flush`](https://pandas.pydata.org/docs/reference/api/pandas.HDFStore.flush.html#pandas.HDFStore.flush "(pandasref에서)")([fsync]) | 버퍼링된 모든 수정 사항을 디스크에 강제로 기록합니다. |
| [`HDFStore.info`](https://pandas.pydata.org/docs/reference/api/pandas.HDFStore.info.html#pandas.HDFStore.info "(pandasref에서)")() | 저장소에 대한 자세한 정보를 출력합니다. |
| [`HDFStore.is_open`](https://pandas.pydata.org/docs/reference/api/pandas.HDFStore.is_open.html#pandas.HDFStore.is_open "(pandasref에서)") | 파일이 열려 있는지 나타내는 불리언을 반환합니다. |
| [`HDFStore.keys`](https://pandas.pydata.org/docs/reference/api/pandas.HDFStore.keys.html#pandas.HDFStore.keys "(pandasref에서)")([include]) | HDFStore에 저장된 객체에 해당하는 키의 리스트를 반환합니다. |
| [`HDFStore.groups`](https://pandas.pydata.org/docs/reference/api/pandas.HDFStore.groups.html#pandas.HDFStore.groups "(pandasref에서)")() | 모든 최상위 노드의 리스트를 반환합니다. |
| [`HDFStore.get_storer`](https://pandas.pydata.org/docs/reference/api/pandas.HDFStore.get_storer.html#pandas.HDFStore.get_storer "(pandasref에서)")(key) | 키에 해당하는 storer 객체를 반환합니다. |
| [`HDFStore.walk`](https://pandas.pydata.org/docs/reference/api/pandas.HDFStore.walk.html#pandas.HDFStore.walk "(pandasref에서)")([where]) | pandas 객체를 찾아 pytables 그룹 계층 구조를 순회합니다. |

경고

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")이나 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")의 서브클래스를 HDF5에 저장할 수 있지만, 저장하면 서브클래스의 타입은 사라집니다.

## Feather

|  |  |
| --- | --- |
| [`read_feather`](https://pandas.pydata.org/docs/reference/api/pandas.read_feather.html#pandas.read_feather "(pandasref에서)")(path[, columns, use_threads, ...]) | 파일 경로에서 feather 형식 객체를 로드합니다. |
| [`DataFrame.to_feather`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_feather.html#pandas.DataFrame.to_feather "(pandasref에서)")(path, **kwargs) | DataFrame을 바이너리 Feather 형식으로 씁니다. |

## Parquet

|  |  |
| --- | --- |
| [`read_parquet`](https://pandas.pydata.org/docs/reference/api/pandas.read_parquet.html#pandas.read_parquet "(pandasref에서)")(path[, engine, columns, ...]) | 파일 경로에서 parquet 객체를 로드하여 DataFrame을 반환합니다. |
| [`DataFrame.to_parquet`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_parquet.html#pandas.DataFrame.to_parquet "(pandasref에서)")([path, engine, ...]) | DataFrame을 바이너리 parquet 형식으로 씁니다. |

## Iceberg

|  |  |
| --- | --- |
| [`read_iceberg`](https://pandas.pydata.org/docs/reference/api/pandas.read_iceberg.html#pandas.read_iceberg "(pandasref에서)")(table_identifier[, ...]) | Apache Iceberg 테이블을 pandas DataFrame으로 읽습니다. |
| [`DataFrame.to_iceberg`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_iceberg.html#pandas.DataFrame.to_iceberg "(pandasref에서)")(table_identifier[, ...]) | DataFrame을 Apache Iceberg 테이블에 씁니다. |

경고

`read_iceberg`는 실험적이며 경고 없이 변경될 수 있습니다.

## ORC

|  |  |
| --- | --- |
| [`read_orc`](https://pandas.pydata.org/docs/reference/api/pandas.read_orc.html#pandas.read_orc "(pandasref에서)")(path[, columns, dtype_backend, ...]) | 파일 경로에서 ORC 객체를 로드하여 DataFrame을 반환합니다. |
| [`DataFrame.to_orc`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_orc.html#pandas.DataFrame.to_orc "(pandasref에서)")([path, engine, index, ...]) | DataFrame을 Optimized Row Columnar(ORC) 형식으로 씁니다. |

## SAS

|  |  |
| --- | --- |
| [`read_sas`](https://pandas.pydata.org/docs/reference/api/pandas.read_sas.html#pandas.read_sas "(pandasref에서)")(filepath_or_buffer, *[, format, ...]) | XPORT 또는 SAS7BDAT 형식으로 저장된 SAS 파일을 읽습니다. |

## SPSS

|  |  |
| --- | --- |
| [`read_spss`](https://pandas.pydata.org/docs/reference/api/pandas.read_spss.html#pandas.read_spss "(pandasref에서)")(path[, usecols, ...]) | 파일 경로에서 SPSS 파일을 로드하여 DataFrame을 반환합니다. |

## SQL

|  |  |
| --- | --- |
| [`read_sql_table`](https://pandas.pydata.org/docs/reference/api/pandas.read_sql_table.html#pandas.read_sql_table "(pandasref에서)")(table_name, con[, schema, ...]) | SQL 데이터베이스 테이블을 DataFrame으로 읽습니다. |
| [`read_sql_query`](https://pandas.pydata.org/docs/reference/api/pandas.read_sql_query.html#pandas.read_sql_query "(pandasref에서)")(sql, con[, index_col, ...]) | SQL 쿼리를 DataFrame으로 읽습니다. |
| [`read_sql`](https://pandas.pydata.org/docs/reference/api/pandas.read_sql.html#pandas.read_sql "(pandasref에서)")(sql, con[, index_col, ...]) | SQL 쿼리나 데이터베이스 테이블을 DataFrame으로 읽습니다. |
| [`DataFrame.to_sql`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_sql.html#pandas.DataFrame.to_sql "(pandasref에서)")(name, con, *[, schema, ...]) | DataFrame에 저장된 레코드를 SQL 데이터베이스에 씁니다. |

## STATA

|  |  |
| --- | --- |
| [`read_stata`](https://pandas.pydata.org/docs/reference/api/pandas.read_stata.html#pandas.read_stata "(pandasref에서)")(filepath_or_buffer, *[, ...]) | Stata 파일을 DataFrame으로 읽습니다. |
| [`DataFrame.to_stata`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_stata.html#pandas.DataFrame.to_stata "(pandasref에서)")(path, *[, convert_dates, ...]) | DataFrame 객체를 Stata dta 형식으로 내보냅니다. |

|  |  |
| --- | --- |
| [`StataReader.data_label`](https://pandas.pydata.org/docs/reference/api/pandas.io.stata.StataReader.data_label.html#pandas.io.stata.StataReader.data_label "(pandasref에서)") | Stata 파일의 데이터 레이블을 반환합니다. |
| [`StataReader.value_labels`](https://pandas.pydata.org/docs/reference/api/pandas.io.stata.StataReader.value_labels.html#pandas.io.stata.StataReader.value_labels "(pandasref에서)")() | 각 값 레이블 이름을 해당 값과 레이블에 매핑하는 중첩 딕셔너리를 반환합니다. |
| [`StataReader.variable_labels`](https://pandas.pydata.org/docs/reference/api/pandas.io.stata.StataReader.variable_labels.html#pandas.io.stata.StataReader.variable_labels "(pandasref에서)")() | 각 변수 이름을 해당 레이블과 연결하는 딕셔너리를 반환합니다. |
| [`StataWriter.write_file`](https://pandas.pydata.org/docs/reference/api/pandas.io.stata.StataWriter.write_file.html#pandas.io.stata.StataWriter.write_file "(pandasref에서)")() | DataFrame 객체를 Stata dta 형식으로 내보냅니다. |
