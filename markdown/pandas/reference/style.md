<!-- 원문: https://pandas.pydata.org/docs/reference/style.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 스타일

참고

개요는 [테이블 시각화](../user_guide/style.md)를 참고하세요.

`Styler` 객체는 [`pandas.DataFrame.style`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.style.html#pandas.DataFrame.style "(pandasref에서)")이 반환합니다.

## Styler 생성자

|  |  |
| --- | --- |
| [`Styler`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.html#pandas.io.formats.style.Styler "(pandasref에서)")(data[, precision, table_styles, ...]) | HTML과 CSS를 사용해 데이터에 따라 DataFrame 또는 Series에 스타일을 지정하도록 돕습니다. |
| [`Styler.from_custom_template`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.from_custom_template.html#pandas.io.formats.style.Styler.from_custom_template "(pandasref에서)")(searchpath[, ...]) | `Styler`의 서브클래스를 만드는 팩토리 함수입니다. |

## Styler 프로퍼티

|  |  |
| --- | --- |
| [`Styler.env`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.env.html#pandas.io.formats.style.Styler.env "(pandasref에서)") |  |
| [`Styler.template_html`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.template_html.html#pandas.io.formats.style.Styler.template_html "(pandasref에서)") |  |
| [`Styler.template_html_style`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.template_html_style.html#pandas.io.formats.style.Styler.template_html_style "(pandasref에서)") |  |
| [`Styler.template_html_table`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.template_html_table.html#pandas.io.formats.style.Styler.template_html_table "(pandasref에서)") |  |
| [`Styler.template_latex`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.template_latex.html#pandas.io.formats.style.Styler.template_latex "(pandasref에서)") |  |
| [`Styler.template_typst`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.template_typst.html#pandas.io.formats.style.Styler.template_typst "(pandasref에서)") |  |
| [`Styler.template_string`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.template_string.html#pandas.io.formats.style.Styler.template_string "(pandasref에서)") |  |
| [`Styler.loader`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.loader.html#pandas.io.formats.style.Styler.loader "(pandasref에서)") |  |

## 스타일 적용

|  |  |
| --- | --- |
| [`Styler.apply`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.apply.html#pandas.io.formats.style.Styler.apply "(pandasref에서)")(func[, axis, subset]) | CSS 스타일 지정 함수를 열별, 행별 또는 테이블 전체에 적용합니다. |
| [`Styler.map`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.map.html#pandas.io.formats.style.Styler.map "(pandasref에서)")(func[, subset]) | CSS 스타일 지정 함수를 요소별로 적용합니다. |
| [`Styler.apply_index`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.apply_index.html#pandas.io.formats.style.Styler.apply_index "(pandasref에서)")(func[, axis, level]) | CSS 스타일 지정 함수를 인덱스 또는 열 헤더에 레벨별로 적용합니다. |
| [`Styler.map_index`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.map_index.html#pandas.io.formats.style.Styler.map_index "(pandasref에서)")(func[, axis, level]) | CSS 스타일 지정 함수를 인덱스 또는 열 헤더에 요소별로 적용합니다. |
| [`Styler.format`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.format.html#pandas.io.formats.style.Styler.format "(pandasref에서)")([formatter, subset, na_rep, ...]) | 셀의 텍스트 표시 값을 서식화합니다. |
| [`Styler.format_index`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.format_index.html#pandas.io.formats.style.Styler.format_index "(pandasref에서)")([formatter, axis, ...]) | 인덱스 레이블 또는 열 헤더의 텍스트 표시 값을 서식화합니다. |
| [`Styler.format_index_names`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.format_index_names.html#pandas.io.formats.style.Styler.format_index_names "(pandasref에서)")([formatter, axis, ...]) | 인덱스 이름 또는 열 이름의 텍스트 표시 값을 서식화합니다. |
| [`Styler.relabel_index`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.relabel_index.html#pandas.io.formats.style.Styler.relabel_index "(pandasref에서)")(labels[, axis, level]) | 인덱스 또는 열 헤더의 키가 지정한 값의 집합으로 표시되도록 레이블을 다시 지정합니다. |
| [`Styler.hide`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.hide.html#pandas.io.formats.style.Styler.hide "(pandasref에서)")([subset, axis, level, names]) | 전체 인덱스 / 열 헤더 또는 특정 행 / 열을 표시되지 않도록 숨깁니다. |
| [`Styler.concat`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.concat.html#pandas.io.formats.style.Styler.concat "(pandasref에서)")(other) | 다른 Styler를 덧붙여 출력을 하나의 테이블로 결합합니다. |
| [`Styler.set_td_classes`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.set_td_classes.html#pandas.io.formats.style.Styler.set_td_classes "(pandasref에서)")(classes) | HTML `<td>` 요소의 `class` 어트리뷰트를 설정합니다. |
| [`Styler.set_table_styles`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.set_table_styles.html#pandas.io.formats.style.Styler.set_table_styles "(pandasref에서)")([table_styles, ...]) | HTML `<style>` 요소에 포함되는 테이블 스타일을 설정합니다. |
| [`Styler.set_table_attributes`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.set_table_attributes.html#pandas.io.formats.style.Styler.set_table_attributes "(pandasref에서)")(attributes) | HTML `<table>` 요소에 추가되는 테이블 어트리뷰트를 설정합니다. |
| [`Styler.set_tooltips`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.set_tooltips.html#pandas.io.formats.style.Styler.set_tooltips "(pandasref에서)")(ttips[, props, ...]) | `:hover` 툴팁을 생성하는 문자열 DataFrame을 `Styler`에 설정합니다. |
| [`Styler.set_caption`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.set_caption.html#pandas.io.formats.style.Styler.set_caption "(pandasref에서)")(caption) | HTML `<caption>` 요소에 추가되는 텍스트를 설정합니다. |
| [`Styler.set_sticky`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.set_sticky.html#pandas.io.formats.style.Styler.set_sticky "(pandasref에서)")([axis, pixel_size, levels]) | 스크롤되는 프레임에서 인덱스 또는 열 헤더를 항상 표시하는 CSS를 추가합니다. |
| [`Styler.set_properties`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.set_properties.html#pandas.io.formats.style.Styler.set_properties "(pandasref에서)")([subset]) | 주어진 부분집합의 각 HTML `<td>` 요소에 정의된 CSS 프로퍼티를 설정합니다. |
| [`Styler.set_uuid`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.set_uuid.html#pandas.io.formats.style.Styler.set_uuid "(pandasref에서)")(uuid) | HTML 요소의 `id` 어트리뷰트에 적용되는 uuid를 설정합니다. |
| [`Styler.clear`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.clear.html#pandas.io.formats.style.Styler.clear "(pandasref에서)")() | 이전에 적용한 스타일을 모두 제거하여 `Styler`를 재설정합니다. |
| [`Styler.pipe`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.pipe.html#pandas.io.formats.style.Styler.pipe "(pandasref에서)")(func, *args, **kwargs) | `func(self, *args, **kwargs)`를 적용하고 그 결과를 반환합니다. |

## 내장 스타일

|  |  |
| --- | --- |
| [`Styler.highlight_null`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.highlight_null.html#pandas.io.formats.style.Styler.highlight_null "(pandasref에서)")([color, subset, props]) | 스타일로 결측값을 강조합니다. |
| [`Styler.highlight_max`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.highlight_max.html#pandas.io.formats.style.Styler.highlight_max "(pandasref에서)")([subset, color, axis, ...]) | 스타일로 최댓값을 강조합니다. |
| [`Styler.highlight_min`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.highlight_min.html#pandas.io.formats.style.Styler.highlight_min "(pandasref에서)")([subset, color, axis, ...]) | 스타일로 최솟값을 강조합니다. |
| [`Styler.highlight_between`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.highlight_between.html#pandas.io.formats.style.Styler.highlight_between "(pandasref에서)")([subset, color, ...]) | 스타일로 정의된 범위를 강조합니다. |
| [`Styler.highlight_quantile`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.highlight_quantile.html#pandas.io.formats.style.Styler.highlight_quantile "(pandasref에서)")([subset, color, ...]) | 스타일로 분위수로 정의된 값을 강조합니다. |
| [`Styler.background_gradient`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.background_gradient.html#pandas.io.formats.style.Styler.background_gradient "(pandasref에서)")([cmap, low, ...]) | 그라데이션 스타일로 배경에 색을 입힙니다. |
| [`Styler.text_gradient`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.text_gradient.html#pandas.io.formats.style.Styler.text_gradient "(pandasref에서)")([cmap, low, high, ...]) | 그라데이션 스타일로 텍스트에 색을 입힙니다. |
| [`Styler.bar`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.bar.html#pandas.io.formats.style.Styler.bar "(pandasref에서)")([subset, axis, color, cmap, ...]) | 셀 배경에 막대그래프를 그립니다. |

## 스타일 내보내기와 가져오기

|  |  |
| --- | --- |
| [`Styler.to_html`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.to_html.html#pandas.io.formats.style.Styler.to_html "(pandasref에서)")([buf, table_uuid, ...]) | Styler를 HTML-CSS 형식으로 파일, 버퍼 또는 문자열에 씁니다. |
| [`Styler.to_latex`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.to_latex.html#pandas.io.formats.style.Styler.to_latex "(pandasref에서)")([buf, column_format, ...]) | Styler를 LaTeX 형식으로 파일, 버퍼 또는 문자열에 씁니다. |
| [`Styler.to_typst`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.to_typst.html#pandas.io.formats.style.Styler.to_typst "(pandasref에서)")([buf, encoding, ...]) | Styler를 Typst 형식으로 파일, 버퍼 또는 문자열에 씁니다. |
| [`Styler.to_excel`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.to_excel.html#pandas.io.formats.style.Styler.to_excel "(pandasref에서)")(excel_writer[, sheet_name, ...]) | Styler를 Excel 시트에 씁니다. |
| [`Styler.to_string`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.to_string.html#pandas.io.formats.style.Styler.to_string "(pandasref에서)")([buf, encoding, ...]) | Styler를 텍스트 형식으로 파일, 버퍼 또는 문자열에 씁니다. |
| [`Styler.export`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.export.html#pandas.io.formats.style.Styler.export "(pandasref에서)")() | 현재 Styler에 적용된 스타일을 내보냅니다. |
| [`Styler.use`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.use.html#pandas.io.formats.style.Styler.use "(pandasref에서)")(styles) | 현재 Styler에 스타일을 설정합니다. |
