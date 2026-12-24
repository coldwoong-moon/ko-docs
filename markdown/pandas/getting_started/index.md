<!-- 원문: https://pandas.pydata.org/docs/getting_started/index.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 시작하기

아무것도 설치하지 않고 브라우저에서 pandas를 바로 써 보려면 [온라인으로 pandas 사용해 보기](https://pandas.pydata.org/try.html) 페이지를 이용할 수 있습니다.

## 설치

conda를 사용하시나요?

pandas는 [conda-forge](https://anaconda.org/conda-forge/pandas)에서 conda로 설치할 수 있습니다.

```bash
conda install -c conda-forge pandas
```

pip를 선호하시나요?

pandas는 [PyPI](https://pypi.org/project/pandas)에서 pip로 설치할 수 있습니다.

```bash
pip install pandas
```

자세한 안내가 필요하신가요?

특정 버전을 설치하시나요? 소스에서 설치하시나요? 고급 설치 페이지를 확인하세요.

[더 알아보기](install.md#install)

## pandas 소개

pandas는 어떤 종류의 데이터를 다루나요?

[튜토리얼로 바로 가기](intro_tutorials/01_table_oriented.md#min-tut-01-tableoriented)

스프레드시트나 데이터베이스에 저장된 데이터처럼 표 형식의 데이터를 다룰 때 pandas가 알맞은 도구입니다. pandas는 데이터를 탐색하고 정제하고 처리하는 일을 도와줍니다. pandas에서는 데이터 테이블을 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")이라고 합니다.

![../../../pandas/_images/01_table_dataframe.svg](../../../pandas/_images/01_table_dataframe.svg)

[입문 튜토리얼로 이동](intro_tutorials/01_table_oriented.md#min-tut-01-tableoriented)

[사용자 안내서로 이동](../user_guide/dsintro.md#dsintro)

표 형식 데이터는 어떻게 읽고 쓰나요?

[튜토리얼로 바로 가기](intro_tutorials/02_read_write.md#min-tut-02-read-write)

pandas는 여러 파일 형식과 데이터 소스(csv, excel, sql, json, parquet 등)와의 연동을 기본으로 지원합니다. 이러한 각 데이터 소스에서 데이터를 가져오는 기능은 `read_*` 접두사가 붙은 함수가 제공합니다. 마찬가지로 `to_*` 메서드는 데이터를 저장하는 데 사용합니다.

![../../../pandas/_images/02_io_readwrite.svg](../../../pandas/_images/02_io_readwrite.svg)

[입문 튜토리얼로 이동](intro_tutorials/02_read_write.md#min-tut-02-read-write)

[사용자 안내서로 이동](../user_guide/io.md#io)

테이블의 부분 집합은 어떻게 선택하나요?

[튜토리얼로 바로 가기](intro_tutorials/03_subset_data.md#min-tut-03-subset)

특정 행이나 열을 선택하거나 필터링하시나요? 특정 조건으로 데이터를 필터링하시나요? 필요한 데이터를 슬라이싱, 선택, 추출하는 메서드가 pandas에 있습니다.

![../../../pandas/_images/03_subset_columns_rows.svg](../../../pandas/_images/03_subset_columns_rows.svg)

[입문 튜토리얼로 이동](intro_tutorials/03_subset_data.md#min-tut-03-subset)

[사용자 안내서로 이동](../user_guide/indexing.md#indexing)

pandas에서 그래프는 어떻게 만드나요?

[튜토리얼로 바로 가기](intro_tutorials/04_plotting.md#min-tut-04-plotting)

pandas는 Matplotlib의 강력한 기능을 이용한 데이터 플롯을 기본으로 제공합니다. 데이터에 맞는 플롯 종류(산점도, 막대, 상자 그림 등)를 고르기만 하면 됩니다.

![../../../pandas/_images/04_plot_overview.svg](../../../pandas/_images/04_plot_overview.svg)

[입문 튜토리얼로 이동](intro_tutorials/04_plotting.md#min-tut-04-plotting)

[사용자 안내서로 이동](../user_guide/visualization.md#visualization)

기존 열에서 파생된 새 열은 어떻게 만드나요?

[튜토리얼로 바로 가기](intro_tutorials/05_add_columns.md#min-tut-05-columns)

계산을 하려고 데이터 테이블의 모든 행을 반복할 필요가 없습니다. pandas에서 열 데이터 조작은 요소별로 동작합니다. 다른 열에 있는 기존 데이터를 바탕으로 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 열을 추가하는 일은 간단합니다.

![../../../pandas/_images/05_newcolumn_2.svg](../../../pandas/_images/05_newcolumn_2.svg)

[입문 튜토리얼로 이동](intro_tutorials/05_add_columns.md#min-tut-05-columns)

[사용자 안내서로 이동](../user_guide/dsintro.md#basics-dataframe-sel-add-del)

요약 통계는 어떻게 계산하나요?

[튜토리얼로 바로 가기](intro_tutorials/06_calculate_statistics.md#min-tut-06-stats)

기본 통계(평균, 중앙값, 최솟값, 최댓값, 개수 등)를 데이터프레임 전체에서 쉽게 계산할 수 있습니다. 이러한 통계나 사용자 정의 집계까지도 전체 데이터셋, 데이터의 슬라이딩 윈도우, 또는 범주별로 그룹화한 데이터에 적용할 수 있습니다. 마지막 방식은 분할-적용-결합(split-apply-combine) 접근법이라고도 합니다.

![../../../pandas/_images/06_groupby.svg](../../../pandas/_images/06_groupby.svg)

[입문 튜토리얼로 이동](intro_tutorials/06_calculate_statistics.md#min-tut-06-stats)

[사용자 안내서로 이동](../user_guide/groupby.md#groupby)

테이블의 배치는 어떻게 재구성하나요?

[튜토리얼로 바로 가기](intro_tutorials/07_reshape_table_layout.md#min-tut-07-reshape)

**데이터 테이블의 구조를 다양한 방법으로 바꿀 수 있습니다. [`melt()`](https://pandas.pydata.org/docs/reference/api/pandas.melt.html#pandas.melt "(pandasref에서)")를 사용하면 넓은 형식의 데이터를 길고 깔끔한(tidy) 형식으로 재구성할 수 있습니다. [`pivot()`](https://pandas.pydata.org/docs/reference/api/pandas.pivot.html#pandas.pivot "(pandasref에서)")을 사용하면**
  긴 형식에서 넓은 형식으로 바꿀 수 있습니다. 집계 기능이 내장되어 있어 명령 하나로 피벗 테이블을 만들 수 있습니다.

![../../../pandas/_images/07_melt.svg](../../../pandas/_images/07_melt.svg)

[입문 튜토리얼로 이동](intro_tutorials/07_reshape_table_layout.md#min-tut-07-reshape)

[사용자 안내서로 이동](../user_guide/reshaping.md#reshaping)

여러 테이블의 데이터는 어떻게 결합하나요?

[튜토리얼로 바로 가기](intro_tutorials/08_combine_dataframes.md#min-tut-08-combine)

데이터베이스와 비슷한 pandas의 조인과 병합 연산을 사용해 여러 테이블을 열 방향 또는 행 방향으로 이어 붙일 수 있습니다.

![../../../pandas/_images/08_concat_row.svg](../../../pandas/_images/08_concat_row.svg)

[입문 튜토리얼로 이동](intro_tutorials/08_combine_dataframes.md#min-tut-08-combine)

[사용자 안내서로 이동](../user_guide/merging.md#merging)

시계열 데이터는 어떻게 다루나요?

[튜토리얼로 바로 가기](intro_tutorials/09_timeseries.md#min-tut-09-timeseries)

pandas는 시계열을 훌륭하게 지원하며, 날짜, 시간, 시간으로 인덱싱된 데이터를 다루는 폭넓은 도구를 갖추고 있습니다.

[입문 튜토리얼로 이동](intro_tutorials/09_timeseries.md#min-tut-09-timeseries)

[사용자 안내서로 이동](../user_guide/timeseries.md#timeseries)

텍스트 데이터는 어떻게 조작하나요?

[튜토리얼로 바로 가기](intro_tutorials/10_text_data.md#min-tut-10-text)

데이터셋에는 숫자 데이터만 들어 있지 않은 경우가 많습니다. pandas는 텍스트 데이터를 정제하고 거기서 유용한 정보를 추출하는 다양한 함수를 제공합니다.

[입문 튜토리얼로 이동](intro_tutorials/10_text_data.md#min-tut-10-text)

[사용자 안내서로 이동](../user_guide/text.md#text)

## 다른 도구를 사용하다 오셨다면

표 형식의 데이터를 조작하는 다른 소프트웨어에 익숙하신가요? 이미 아는 소프트웨어와 비교하면서 pandas의 대응하는 연산을 배워 보세요.



[R 프로그래밍 언어](https://www.r-project.org/)는 `data.frame` 자료 구조를 제공하며, [tidyverse](https://www.tidyverse.org) 같은 패키지는 `data.frame`을 사용하고 확장해 pandas와 비슷한 편리한 데이터 처리 기능을 제공합니다.

[더 알아보기](comparison/comparison_with_r.md#compare-with-r)



`SELECT`, `GROUP BY`, `JOIN` 등에 이미 익숙하신가요? 많은 SQL 조작에 대응하는 기능이 pandas에 있습니다.

[더 알아보기](comparison/comparison_with_sql.md#compare-with-sql)



[STATA](https://en.wikipedia.org/wiki/Stata) 통계 소프트웨어 모음에 포함된 `data set`은 pandas의 `DataFrame`에 해당합니다. STATA에서 알려진 많은 연산에 대응하는 기능이 pandas에 있습니다.

[더 알아보기](comparison/comparison_with_stata.md#compare-with-stata)



[Excel](https://en.wikipedia.org/wiki/Microsoft_Excel)이나 다른 스프레드시트 프로그램 사용자라면 많은 개념을 pandas에 그대로 옮겨 적용할 수 있음을 알게 될 것입니다.

[더 알아보기](comparison/comparison_with_spreadsheets.md#compare-with-spreadsheets)



통계 소프트웨어 모음인 [SAS](https://en.wikipedia.org/wiki/SAS_(software))는 pandas의 `DataFrame`과 매우 비슷한 `data set` 구조를 사용합니다. 필터링이나 문자열 처리 같은 SAS의 벡터화 연산에도 pandas에 비슷한 함수가 있습니다.

[더 알아보기](comparison/comparison_with_sas.md#compare-with-sas)

## 튜토리얼

pandas 기능을 빠르게 훑어보려면 [10분 만에 배우는 pandas](../user_guide/10min.md#min)를 참고하세요.

pandas로 데이터를 조작하는 방법을 간결하게 정리한 pandas [치트 시트](https://pandas.pydata.org/Pandas_Cheat_Sheet.pdf)도 참고할 수 있습니다.

커뮤니티는 온라인에서 볼 수 있는 다양한 튜토리얼을 만듭니다. 그중 일부를 커뮤니티가 기여한 [튜토리얼과 책](tutorials.md#communitytutorials)에 정리해 두었습니다.
