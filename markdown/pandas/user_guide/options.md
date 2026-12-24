<!-- 원문: https://pandas.pydata.org/docs/user_guide/options.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 옵션과 설정

## 개요

pandas에는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 표시, 데이터 동작 등과 관련된 전역 동작을 설정하고 사용자 지정하는 옵션 API가 있습니다.

옵션은 대소문자를 구분하지 않는 전체 “점 표기 방식” 이름을 가집니다(예: `display.max_rows`). 최상위 `options` 어트리뷰트의 어트리뷰트로 옵션을 직접 가져오고 설정할 수 있습니다.

```ipython
In [1]: import pandas as pd

In [2]: pd.options.display.max_rows
Out[2]: 15

In [3]: pd.options.display.max_rows = 999

In [4]: pd.options.display.max_rows
Out[4]: 999
```

API는 `pandas` 네임스페이스에서 직접 사용할 수 있는 관련 함수 5개로 이루어져 있습니다.

- [`get_option()`](https://pandas.pydata.org/docs/reference/api/pandas.get_option.html#pandas.get_option "(pandasref에서)") / [`set_option()`](https://pandas.pydata.org/docs/reference/api/pandas.set_option.html#pandas.set_option "(pandasref에서)") - 단일 옵션의 값을 가져오거나 설정합니다.
- [`reset_option()`](https://pandas.pydata.org/docs/reference/api/pandas.reset_option.html#pandas.reset_option "(pandasref에서)") - 하나 이상의 옵션을 기본값으로 재설정합니다.
- [`describe_option()`](https://pandas.pydata.org/docs/reference/api/pandas.describe_option.html#pandas.describe_option "(pandasref에서)") - 하나 이상의 옵션에 대한 설명을 출력합니다.
- [`option_context()`](https://pandas.pydata.org/docs/reference/api/pandas.option_context.html#pandas.option_context "(pandasref에서)") - 실행 후 이전 설정으로 되돌아가는 옵션 집합으로 코드 블록을 실행합니다.

참고

개발자는 자세한 내용을 [pandas/core/config_init.py](https://github.com/pandas-dev/pandas/blob/main/pandas/core/config_init.py)에서 확인할 수 있습니다.

위의 모든 함수는 모호하지 않은 부분 문자열과 일치시키는 정규식 패턴(`re.search` 방식)을 인수로 받습니다.

```ipython
In [5]: pd.get_option("display.chop_threshold")

In [6]: pd.set_option("display.chop_threshold", 2)

In [7]: pd.get_option("display.chop_threshold")
Out[7]: 2

In [8]: pd.set_option("chop", 4)

In [9]: pd.get_option("display.chop_threshold")
Out[9]: 4
```

다음은 여러 옵션 이름(예: `display.max_colwidth`, `display.max_rows`, `display.max_columns`)과 일치하므로 **동작하지 않습니다**.

```ipython
In [10]: pd.get_option("max")
---------------------------------------------------------------------------
OptionError                               Traceback (most recent call last)
Cell In[10], line 1
----> 1 pd.get_option("max")

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/_config/config.py:190, in get_option(pat)
    146 def get_option(pat: str) -> Any:
    147     """
    148     Retrieve the value of the specified option.
    149 
   (...)    188     4
    189     """
--> 190     return _get_option_impl(pat)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/_config/config.py:194, in _get_option_impl(pat, warn)
    193 def _get_option_impl(pat: str, warn: bool = True) -> Any:
--> 194     key = _get_single_key(pat, warn=warn)
    196     # walk the nested dict
    197     root, k = _get_root(key)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/_config/config.py:135, in _get_single_key(pat, warn, extra_stacklevel)
    133     raise OptionError(f"No such keys(s): {pat!r}")
    134 if len(keys) > 1:
--> 135     raise OptionError("Pattern matched multiple keys")
    136 key = keys[0]
    138 if warn:

OptionError: Pattern matched multiple keys
```

경고

이런 형태의 축약을 사용하면 이후 버전에서 비슷한 이름의 새 옵션이 추가될 때 코드가 깨질 수 있습니다.

## 사용할 수 있는 옵션

[`describe_option()`](https://pandas.pydata.org/docs/reference/api/pandas.describe_option.html#pandas.describe_option "(pandasref에서)")으로 사용할 수 있는 옵션의 목록과 설명을 얻을 수 있습니다. 인수 없이 호출하면 [`describe_option()`](https://pandas.pydata.org/docs/reference/api/pandas.describe_option.html#pandas.describe_option "(pandasref에서)")은 사용할 수 있는 모든 옵션의 설명을 출력합니다.

```ipython
In [11]: pd.describe_option()
compute.use_bottleneck : bool
    Use the bottleneck library to accelerate if it is installed,
    the default is True
    Valid values: False,True
    [default: True] [currently: True]
compute.use_numba : bool
    Use the numba engine option for select operations if it is installed,
    the default is False
    Valid values: False,True
    [default: False] [currently: False]
compute.use_numexpr : bool
    Use the numexpr library to accelerate computation if it is installed,
    the default is True
    Valid values: False,True
    [default: True] [currently: True]
display.chop_threshold : float or None
    if set to a float value, all float values smaller than the given threshold
    will be displayed as exactly 0 by repr and friends.
    [default: None] [currently: None]
display.colheader_justify : 'left'/'right'
    Controls the justification of column headers. used by DataFrameFormatter.
    [default: right] [currently: right]
display.date_dayfirst : boolean
    When True, parses ambiguous dates with the day first, eg 20/01/2005.
    This affects parsing only, not how dates are displayed, and applies to
    the Period constructor and partial-string indexing on a DatetimeIndex.
    Timestamp, to_datetime and read_csv take their own dayfirst keyword and
    are unaffected.
    [default: False] [currently: False]
display.date_yearfirst : boolean
    When True, parses ambiguous dates with the year first, eg 2005/01/20.
    This affects parsing only, not how dates are displayed, and applies to
    the Period constructor and partial-string indexing on a DatetimeIndex.
    Timestamp, to_datetime and read_csv take their own yearfirst keyword and
    are unaffected.
    [default: False] [currently: False]
display.encoding : str/unicode
    Defaults to the detected encoding of the console.
    Specifies the encoding to be used for strings returned by to_string,
    these are generally strings meant to be displayed on the console.
    [default: utf-8] [currently: utf8]
display.expand_frame_repr : boolean
    Whether to print out the full DataFrame repr for wide DataFrames across
    multiple lines, `max_columns` is still respected, but the output will
    wrap-around across multiple "pages" if its width exceeds `display.width`.
    [default: True] [currently: True]
display.float_format : callable
    The callable should accept a floating point number and return
    a string with the desired format of the number. This is used
    in some places like SeriesFormatter.
    See formats.format.EngFormatter for an example.
    [default: None] [currently: None]
display.html.border : int
    A ``border=value`` attribute is inserted in the ``<table>`` tag
    for the DataFrame HTML repr.
    [default: 1] [currently: 1]
display.html.table_schema : boolean
    Whether to publish a Table Schema representation for frontends
    that support it.
    (default: False)
    [default: False] [currently: False]
display.html.use_mathjax : boolean
    When True, Jupyter notebook will process table contents using MathJax,
    rendering mathematical expressions enclosed by the dollar symbol.
    (default: True)
    [default: True] [currently: True]
display.large_repr : 'truncate'/'info'
    For DataFrames exceeding max_rows/max_cols, the repr (and HTML repr) can
    show a truncated table, or switch to the view from
    df.info() (the behaviour in earlier versions of pandas).
    [default: truncate] [currently: truncate]
display.max_categories : int
    This sets the maximum number of categories pandas should output when
    printing out a `Categorical` or a Series of dtype "category".
    [default: 8] [currently: 8]
display.max_columns : int
    If max_cols is exceeded, switch to truncate view. Depending on
    `large_repr`, objects are either centrally truncated or printed as
    a summary view.

    'None' value means unlimited. Beware that printing a large number of
    columns could cause your rendering environment (the browser, etc.) to
    crash.

    In case python/IPython is running in a terminal and `large_repr`
    equals 'truncate' this can be set to 0 or None and pandas will auto-detect
    the width of the terminal and print a truncated object which fits
    the screen width. The IPython notebook, IPython qtconsole, or IDLE
    do not run in a terminal and hence it is not possible to do
    correct auto-detection and defaults to 20.
    [default: 0] [currently: 0]
display.max_colwidth : int or None
    The maximum width in characters of a column in the repr of
    a pandas data structure. When the column overflows, a "..."
    placeholder is embedded in the output. A 'None' value means unlimited.
    [default: 50] [currently: 50]
display.max_dir_items : int
    The number of items that will be added to `dir(...)`. 'None' value means
    unlimited. Because dir is cached, changing this option will not immediately
    affect already existing dataframes until a column is deleted or added.

    This is for instance used to suggest columns from a dataframe to tab
    completion.
    [default: 100] [currently: 100]
display.max_info_columns : int
    max_info_columns is used in DataFrame.info method to decide if
    per column information will be printed.
    [default: 100] [currently: 100]
display.max_info_rows : int
    df.info() will usually show null-counts for each column.
    For large frames this can be quite slow. max_info_rows and max_info_cols
    limit this null check only to frames with smaller dimensions than
    specified.
    [default: 1690785] [currently: 1690785]
display.max_rows : int
    If max_rows is exceeded, switch to truncate view. Depending on
    `large_repr`, objects are either centrally truncated or printed as
    a summary view.

    'None' value means unlimited. Beware that printing a large number of rows
    could cause your rendering environment (the browser, etc.) to crash.

    In case python/IPython is running in a terminal and `large_repr`
    equals 'truncate' this can be set to 0 and pandas will auto-detect
    the height of the terminal and print a truncated object which fits
    the screen height. The IPython notebook, IPython qtconsole, or
    IDLE do not run in a terminal and hence it is not possible to do
    correct auto-detection.
    [default: 60] [currently: 60]
display.max_seq_items : int or None
    When pretty-printing a long sequence, no more than `max_seq_items`
    will be printed. If items are omitted, they will be denoted by the
    addition of "..." to the resulting string.

    If set to None, the number of items to be printed is unlimited.
    [default: 100] [currently: 100]
display.memory_usage : bool, string or None
    This specifies if the memory usage of a DataFrame should be displayed when
    df.info() is called. Valid values True,False,'deep'
    [default: True] [currently: True]
display.min_rows : int
    The numbers of rows to show in a truncated view (when `max_rows` is
    exceeded). Ignored when `max_rows` is set to None or 0. When set to
    None, follows the value of `max_rows`.
    [default: 10] [currently: 10]
display.multi_sparse : boolean
    "sparsify" MultiIndex display (don't display repeated
    elements in outer levels within groups)
    [default: True] [currently: True]
display.notebook_repr_html : boolean
    When True, IPython notebook will use html representation for
    pandas objects (if it is available).
    [default: True] [currently: True]
display.pprint_nest_depth : int
    Controls the number of nested levels to process when pretty-printing
    [default: 3] [currently: 3]
display.precision : int
    Floating point output precision in terms of number of places after the
    decimal, for regular formatting as well as scientific notation. Similar
    to ``precision`` in :meth:`numpy.set_printoptions`.
    [default: 6] [currently: 6]
display.show_dimensions : boolean or 'truncate'
    Whether to print out dimensions at the end of DataFrame repr.
    If 'truncate' is specified, only print out the dimensions if the
    frame is truncated (e.g. not display all rows and/or columns)
    [default: truncate] [currently: truncate]
display.unicode.ambiguous_as_wide : boolean
    Whether to treat characters whose Unicode East Asian Width is ambiguous
    as double-width. Only used when ``display.unicode.east_asian_width`` is
    True (default: False)
    [default: False] [currently: False]
display.unicode.east_asian_width : boolean
    Whether to use the Unicode East Asian Width to calculate the display text
    width, so that double-width characters such as CJK characters and most
    emoji are aligned correctly.
    Enabling this may affect performance (default: False)
    [default: False] [currently: False]
display.width : int
    Width of the display in characters. In case python/IPython is running in
    a terminal this can be set to None and pandas will correctly auto-detect
    the width.
    Note that the IPython notebook, IPython qtconsole, or IDLE do not run in a
    terminal and hence it is not possible to correctly detect the width.
    [default: 80] [currently: 80]
future.distinguish_nan_and_na Whether to treat NaN entries as distinct from pd.NA in numpy-nullable and pyarrow float dtypes. By default treats both interchangeable as missing values (NaN will be coerced to NA). See discussion in https://github.com/pandas-dev/pandas/issues/32265
    [default: False] [currently: False]
future.infer_freq_returns_offset Whether pd.infer_freq and .inferred_freq return a BaseOffset object instead of a string, which will be the default in a future version of pandas. Set to True to opt in to the future behavior, or False to keep the old behavior and silence the warning.
    [default: None] [currently: None]
future.infer_string Whether to infer a sequence of str objects as str dtype rather than object dtype. This has been the default since pandas 3.0. This option is deprecated and will be removed in pandas 4.0, at which point str dtype will always be inferred.
    [default: True] [currently: True]
    (Deprecated, use `` instead.)
future.no_silent_downcasting This option is deprecated and will be removed in a future version. It has no effect.
    [default: False] [currently: False]
    (Deprecated, use `` instead.)
future.python_scalars Whether to return Python scalars instead of NumPy or PyArrow scalars. Values from object dtype data where the operation coerces them to NumPy floats remain NumPy scalars. Currently experimental, setting to True is not recommended for end users.
    [default: False] [currently: False]
io.excel.ods.reader : string
    The default Excel reader engine for 'ods' files. Available options:
    auto, odf, calamine.
    [default: auto] [currently: auto]
io.excel.ods.writer : string
    The default Excel writer engine for 'ods' files. Available options:
    auto, odf.
    [default: auto] [currently: auto]
io.excel.xls.reader : string
    The default Excel reader engine for 'xls' files. Available options:
    auto, xlrd, calamine.
    [default: auto] [currently: auto]
io.excel.xlsb.reader : string
    The default Excel reader engine for 'xlsb' files. Available options:
    auto, pyxlsb, calamine.
    [default: auto] [currently: auto]
io.excel.xlsm.reader : string
    The default Excel reader engine for 'xlsm' files. Available options:
    auto, xlrd, openpyxl, calamine.
    [default: auto] [currently: auto]
io.excel.xlsm.writer : string
    The default Excel writer engine for 'xlsm' files. Available options:
    auto, openpyxl.
    [default: auto] [currently: auto]
io.excel.xlsx.reader : string
    The default Excel reader engine for 'xlsx' files. Available options:
    auto, xlrd, openpyxl, calamine.
    [default: auto] [currently: auto]
io.excel.xlsx.writer : string
    The default Excel writer engine for 'xlsx' files. Available options:
    auto, openpyxl, xlsxwriter.
    [default: auto] [currently: auto]
io.hdf.default_format : format
    default format writing format, if None, then
    put will default to 'fixed' and append will default to 'table'
    [default: None] [currently: None]
io.hdf.dropna_table : boolean
    drop ALL nan rows when appending to a table
    [default: False] [currently: False]
    (Deprecated, use `` instead.)
io.parquet.engine : string
    The default parquet reader/writer engine. Available options:
    'auto', 'pyarrow', 'fastparquet', the default is 'auto'
    [default: auto] [currently: auto]
io.sql.engine : string
    The default sql reader/writer engine. Available options:
    'auto', 'sqlalchemy', the default is 'auto'
    [default: auto] [currently: auto]
mode.chained_assignment : string
    No longer used. This option has had no effect since SettingWithCopyWarning
    was removed in pandas 3.0. This option will be removed in pandas 4.0.
    [default: warn] [currently: warn]
    (Deprecated, use `` instead.)
mode.copy_on_write : bool
    Use new copy-view behaviour using Copy-on-Write. No longer used,
    pandas now always uses Copy-on-Write behavior. This option will
    be removed in pandas 4.0.
    [default: True] [currently: True]
    (Deprecated, use `` instead.)
mode.max_threads : int or None
    Maximum number of worker threads for parallel operations (e.g. ``read_csv``
    for large files).  ``None`` (the default) means use ``min(os.cpu_count(), 6)``,
    further limited to the CPUs available to the process (CPU affinity and cgroup
    limits).  Set to ``1`` to disable parallel execution, or to a fixed number to
    raise the cap or to limit thread usage when pandas is embedded in a larger
    parallel workflow.  Ignored on Emscripten/Pyodide, which cannot spawn threads.
    [default: None] [currently: None]
mode.performance_warnings : boolean
    Whether to show or hide PerformanceWarnings.
    [default: True] [currently: True]
mode.sim_interactive : boolean
    Whether to simulate interactive mode for purposes of testing
    [default: False] [currently: False]
mode.string_storage : string
    The default storage for StringDtype.
    [default: auto] [currently: auto]
plotting.backend : str
    The plotting backend to use. The default value is "matplotlib", the
    backend provided with pandas. Other backends can be specified by
    providing the name of the module that implements the backend.
    [default: matplotlib] [currently: matplotlib]
plotting.matplotlib.register_converters : bool or 'auto'.
    Whether to register converters with matplotlib's units registry for
    dates, times, datetimes, and Periods. Toggling to False will remove
    the converters, restoring any converters that pandas overwrote.
    [default: auto] [currently: auto]
styler.format.decimal : str
    The character representation for the decimal separator for floats and complex.
    This option affects only ``Styler`` rendering (e.g. ``DataFrame.style``), not
    the default Series/DataFrame repr, which is controlled by the ``display.*``
    options.
    [default: .] [currently: .]
styler.format.escape : str, optional
    Whether to escape certain characters according to the given context; html or latex.
    This option affects only ``Styler`` rendering (e.g. ``DataFrame.style``), not
    the default Series/DataFrame repr, which is controlled by the ``display.*``
    options.
    [default: None] [currently: None]
styler.format.formatter : str, callable, dict, optional
    A formatter object to be used as default within ``Styler.format``.
    [default: None] [currently: None]
styler.format.na_rep : str, optional
    The string representation for values identified as missing.
    This option affects only ``Styler`` rendering (e.g. ``DataFrame.style``), not
    the default Series/DataFrame repr, which is controlled by the ``display.*``
    options.
    [default: None] [currently: None]
styler.format.precision : int
    The precision for floats and complex numbers.
    This option affects only ``Styler`` rendering (e.g. ``DataFrame.style``), not
    the default Series/DataFrame repr, which is controlled by the ``display.*``
    options.
    [default: 6] [currently: 6]
styler.format.thousands : str, optional
    The character representation for thousands separator for floats, int and complex.
    This option affects only ``Styler`` rendering (e.g. ``DataFrame.style``), not
    the default Series/DataFrame repr, which is controlled by the ``display.*``
    options.
    [default: None] [currently: None]
styler.html.mathjax : bool
    If False will render special CSS classes to table attributes that indicate Mathjax
    will not be used in Jupyter Notebook.
    [default: True] [currently: True]
styler.latex.environment : str
    The environment to replace ``\begin{table}``. If "longtable" is used results
    in a specific longtable environment format.
    [default: None] [currently: None]
styler.latex.hrules : bool
    Whether to add horizontal rules on top and bottom and below the headers.
    [default: False] [currently: False]
styler.latex.multicol_align : {"r", "c", "l", "naive-l", "naive-r"}
    The specifier for horizontal alignment of sparsified LaTeX multicolumns. Pipe
    decorators can also be added to non-naive values to draw vertical
    rules, e.g. "\|r" will draw a rule on the left side of right aligned merged cells.
    [default: r] [currently: r]
styler.latex.multirow_align : {"c", "t", "b"}
    The specifier for vertical alignment of sparsified LaTeX multirows.
    [default: c] [currently: c]
styler.render.encoding : str
    The encoding used for output HTML and LaTeX files.
    [default: utf-8] [currently: utf-8]
styler.render.max_columns : int, optional
    The maximum number of columns that will be rendered. May still be reduced to
    satisfy ``max_elements``, which takes precedence. Not applied to LaTeX.
    [default: None] [currently: None]
styler.render.max_elements : int
    The maximum number of data-cell (<td>) elements that will be rendered before
    trimming will occur over columns, rows or both if needed. Not applied to LaTeX.
    [default: 262144] [currently: 262144]
styler.render.max_rows : int, optional
    The maximum number of rows that will be rendered. May still be reduced to
    satisfy ``max_elements``, which takes precedence. Not applied to LaTeX.
    [default: None] [currently: None]
styler.render.repr : str
    Determine which output to use in Jupyter Notebook in {"html", "latex"}.
    [default: html] [currently: html]
styler.sparse.columns : bool
    Whether to sparsify the display of hierarchical columns. Setting to False will
    display each explicit level element in a hierarchical key for each column.
    [default: True] [currently: True]
styler.sparse.index : bool
    Whether to sparsify the display of a hierarchical index. Setting to False will
    display each explicit level element in a hierarchical key for each row.
    [default: True] [currently: True]
```

## 옵션 가져오기와 설정하기

위에서 설명했듯이 [`get_option()`](https://pandas.pydata.org/docs/reference/api/pandas.get_option.html#pandas.get_option "(pandasref에서)")과 [`set_option()`](https://pandas.pydata.org/docs/reference/api/pandas.set_option.html#pandas.set_option "(pandasref에서)")은 pandas 네임스페이스에서 사용할 수 있습니다. 옵션을 바꾸려면 `set_option('option regex', new_value)`를 호출하세요.

```ipython
In [12]: pd.get_option("mode.sim_interactive")
Out[12]: False

In [13]: pd.set_option("mode.sim_interactive", True)

In [14]: pd.get_option("mode.sim_interactive")
Out[14]: True
```

참고

`'mode.sim_interactive'` 옵션은 주로 디버깅 목적으로 사용됩니다.

[`reset_option()`](https://pandas.pydata.org/docs/reference/api/pandas.reset_option.html#pandas.reset_option "(pandasref에서)")을 사용해 설정의 기본값으로 되돌릴 수 있습니다

```ipython
In [15]: pd.get_option("display.max_rows")
Out[15]: 60

In [16]: pd.set_option("display.max_rows", 999)

In [17]: pd.get_option("display.max_rows")
Out[17]: 999

In [18]: pd.reset_option("display.max_rows")

In [19]: pd.get_option("display.max_rows")
Out[19]: 60
```

(정규식을 사용해) 여러 옵션을 한 번에 재설정할 수도 있습니다.

```ipython
In [20]: pd.reset_option("^display")
```

[`option_context()`](https://pandas.pydata.org/docs/reference/api/pandas.option_context.html#pandas.option_context "(pandasref에서)") 컨텍스트 매니저는 최상위 API를 통해 제공되며, 주어진 옵션 값으로 코드를 실행할 수 있게 합니다. `with` 블록을 나가면 옵션 값이 자동으로 복원됩니다.

```ipython
In [21]: with pd.option_context("display.max_rows", 10, "display.max_columns", 5):
   ....:     print(pd.get_option("display.max_rows"))
   ....:     print(pd.get_option("display.max_columns"))
   ....: 
10
5

In [22]: print(pd.get_option("display.max_rows"))
60

In [23]: print(pd.get_option("display.max_columns"))
0
```

## Python/IPython 환경에서 시작 옵션 설정하기

Python/IPython 환경의 시작 스크립트를 사용해 pandas를 임포트하고 옵션을 설정하면 pandas로 작업하는 것이 더 효율적이 됩니다. 이렇게 하려면 원하는 프로필의 시작 디렉터리에 `.py`나 `.ipy` 스크립트를 만드세요. 기본 IPython 프로필에 시작 폴더가 있는 예는 다음 위치에서 찾을 수 있습니다.

```text
$IPYTHONDIR/profile_default/startup
```

자세한 내용은 [IPython 문서](https://ipython.readthedocs.io/en/stable/interactive/tutorial.html#startup-files)에서 찾을 수 있습니다. pandas용 시작 스크립트의 예는 다음과 같습니다.

```python
import pandas as pd

pd.set_option("display.max_rows", 999)
pd.set_option("display.precision", 5)
```

## 자주 사용하는 옵션

다음은 더 자주 사용하는 표시 옵션을 보여 줍니다.

`display.max_rows`와 `display.max_columns`는 프레임을 보기 좋게 출력할 때 표시되는 최대 행 수와 열 수를 설정합니다. 잘린 줄은 줄임표로 대체됩니다.

```ipython
In [24]: df = pd.DataFrame(np.random.randn(7, 2))

In [25]: pd.set_option("display.max_rows", 7)

In [26]: df
Out[26]: 
          0         1
0  0.469112 -0.282863
1 -1.509059 -1.135632
2  1.212112 -0.173215
3  0.119209 -1.044236
4 -0.861849 -2.104569
5 -0.494929  1.071804
6  0.721555 -0.706771

In [27]: pd.set_option("display.max_rows", 5)

In [28]: df
Out[28]: 
           0         1
0   0.469112 -0.282863
1  -1.509059 -1.135632
..       ...       ...
5  -0.494929  1.071804
6   0.721555 -0.706771

[7 rows x 2 columns]

In [29]: pd.reset_option("display.max_rows")
```

`display.max_rows`를 넘으면 `display.min_rows` 옵션이 잘린 repr에 표시할 행 수를 결정합니다.

```ipython
In [30]: pd.set_option("display.max_rows", 8)

In [31]: pd.set_option("display.min_rows", 4)

# below max_rows -> all rows shown
In [32]: df = pd.DataFrame(np.random.randn(7, 2))

In [33]: df
Out[33]: 
          0         1
0 -1.039575  0.271860
1 -0.424972  0.567020
2  0.276232 -1.087401
3 -0.673690  0.113648
4 -1.478427  0.524988
5  0.404705  0.577046
6 -1.715002 -1.039268

# above max_rows -> only min_rows (4) rows shown
In [34]: df = pd.DataFrame(np.random.randn(9, 2))

In [35]: df
Out[35]: 
           0         1
0  -0.370647 -1.157892
1  -1.344312  0.844885
..       ...       ...
7   0.276662 -0.472035
8  -0.013960 -0.362543

[9 rows x 2 columns]

In [36]: pd.reset_option("display.max_rows")

In [37]: pd.reset_option("display.min_rows")
```

`display.expand_frame_repr`을 사용하면 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 표현이 모든 열에 걸쳐 줄바꿈되면서 여러 페이지로 늘어날 수 있습니다.

```ipython
In [38]: df = pd.DataFrame(np.random.randn(5, 10))

In [39]: pd.set_option("expand_frame_repr", True)

In [40]: df
Out[40]: 
          0         1         2  ...         7         8         9
0 -0.006154 -0.923061  0.895717  ...  1.340309 -1.170299 -0.226169
1  0.410835  0.813850  0.132003  ... -1.436737 -1.413681  1.607920
2  1.024180  0.569605  0.875906  ... -0.078638  0.545952 -1.219217
3 -1.226825  0.769804 -1.281247  ...  0.341734  0.959726 -1.110336
4 -0.619976  0.149748 -0.732339  ...  0.301624 -2.179861 -1.369849

[5 rows x 10 columns]

In [41]: pd.set_option("expand_frame_repr", False)

In [42]: df
Out[42]: 
          0         1         2         3         4         5         6         7         8         9
0 -0.006154 -0.923061  0.895717  0.805244 -1.206412  2.565646  1.431256  1.340309 -1.170299 -0.226169
1  0.410835  0.813850  0.132003 -0.827317 -0.076467 -1.187678  1.130127 -1.436737 -1.413681  1.607920
2  1.024180  0.569605  0.875906 -2.211372  0.974466 -2.006747 -0.410001 -0.078638  0.545952 -1.219217
3 -1.226825  0.769804 -1.281247 -0.727707 -0.121306 -0.097883  0.695775  0.341734  0.959726 -1.110336
4 -0.619976  0.149748 -0.732339  0.687738  0.176444  0.403310 -0.154951  0.301624 -2.179861 -1.369849

In [43]: pd.reset_option("expand_frame_repr")
```

`display.large_repr`은 `max_columns`나 `max_rows`를 넘는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 잘린 프레임이나 요약으로 표시합니다.

```ipython
In [44]: df = pd.DataFrame(np.random.randn(10, 10))

In [45]: pd.set_option("display.max_rows", 5)

In [46]: pd.set_option("large_repr", "truncate")

In [47]: df
Out[47]: 
           0         1         2  ...         7         8         9
0  -0.954208  1.462696 -1.743161  ...  0.995761  2.396780  0.014871
1   3.357427 -0.317441 -1.236269  ...  0.380396  0.084844  0.432390
..       ...       ...       ...  ...       ...       ...       ...
8  -0.303421 -0.858447  0.306996  ...  0.476720  0.473424 -0.242861
9  -0.014805 -0.284319  0.650776  ...  1.613616  0.464000  0.227371

[10 rows x 10 columns]

In [48]: pd.set_option("large_repr", "info")

In [49]: df
Out[49]: 
<class 'pandas.DataFrame'>
RangeIndex: 10 entries, 0 to 9
Data columns (total 10 columns):
 #   Column  Non-Null Count  Dtype  
---  ------  --------------  -----  
 0   0       10 non-null     float64
 1   1       10 non-null     float64
 2   2       10 non-null     float64
 3   3       10 non-null     float64
 4   4       10 non-null     float64
 5   5       10 non-null     float64
 6   6       10 non-null     float64
 7   7       10 non-null     float64
 8   8       10 non-null     float64
 9   9       10 non-null     float64
dtypes: float64(10)
memory usage: 932.0 bytes

In [50]: pd.reset_option("large_repr")

In [51]: pd.reset_option("display.max_rows")
```

`display.max_colwidth`는 열의 최대 너비를 설정합니다. 이 길이 이상인 셀은 줄임표와 함께 잘립니다.

```ipython
In [52]: df = pd.DataFrame(
   ....:     np.array(
   ....:         [
   ....:             ["foo", "bar", "bim", "uncomfortably long string"],
   ....:             ["horse", "cow", "banana", "apple"],
   ....:         ]
   ....:     )
   ....: )
   ....: 

In [53]: pd.set_option("max_colwidth", 40)

In [54]: df
Out[54]: 
       0    1       2                          3
0    foo  bar     bim  uncomfortably long string
1  horse  cow  banana                      apple

In [55]: pd.set_option("max_colwidth", 6)

In [56]: df
Out[56]: 
       0    1      2      3
0    foo  bar    bim  un...
1  horse  cow  ba...  apple

In [57]: pd.reset_option("max_colwidth")
```

`display.max_info_columns`는 [`info()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.info.html#pandas.DataFrame.info "(pandasref에서)")를 호출할 때 표시되는 열 수의 임곗값을 설정합니다.

```ipython
In [58]: df = pd.DataFrame(np.random.randn(10, 10))

In [59]: pd.set_option("max_info_columns", 11)

In [60]: df.info()
<class 'pandas.DataFrame'>
RangeIndex: 10 entries, 0 to 9
Data columns (total 10 columns):
 #   Column  Non-Null Count  Dtype  
---  ------  --------------  -----  
 0   0       10 non-null     float64
 1   1       10 non-null     float64
 2   2       10 non-null     float64
 3   3       10 non-null     float64
 4   4       10 non-null     float64
 5   5       10 non-null     float64
 6   6       10 non-null     float64
 7   7       10 non-null     float64
 8   8       10 non-null     float64
 9   9       10 non-null     float64
dtypes: float64(10)
memory usage: 932.0 bytes

In [61]: pd.set_option("max_info_columns", 5)

In [62]: df.info()
<class 'pandas.DataFrame'>
RangeIndex: 10 entries, 0 to 9
Columns: 10 entries, 0 to 9
dtypes: float64(10)
memory usage: 932.0 bytes

In [63]: pd.reset_option("max_info_columns")
```

`display.max_info_rows`: [`info()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.info.html#pandas.DataFrame.info "(pandasref에서)")는 보통 각 열의 널 개수를 표시합니다. 큰 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에서는 이것이 상당히 느릴 수 있습니다. `max_info_rows`와 `max_info_cols`는 이 널 검사를 각각 지정한 행과 열로 제한합니다. [`info()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.info.html#pandas.DataFrame.info "(pandasref에서)")의 키워드 인수 `show_counts=True`는 이를 재정의합니다.

```ipython
In [64]: df = pd.DataFrame(np.random.choice([0, 1, np.nan], size=(10, 10)))

In [65]: df
Out[65]: 
     0    1    2    3    4    5    6    7    8    9
0  0.0  NaN  1.0  NaN  NaN  0.0  NaN  0.0  NaN  1.0
1  1.0  NaN  1.0  1.0  1.0  1.0  NaN  0.0  0.0  NaN
2  0.0  NaN  1.0  0.0  0.0  NaN  NaN  NaN  NaN  0.0
3  NaN  NaN  NaN  0.0  1.0  1.0  NaN  1.0  NaN  1.0
4  0.0  NaN  NaN  NaN  0.0  NaN  NaN  NaN  1.0  0.0
5  0.0  1.0  1.0  1.0  1.0  0.0  NaN  NaN  1.0  0.0
6  1.0  1.0  1.0  NaN  1.0  NaN  1.0  0.0  NaN  NaN
7  0.0  0.0  1.0  0.0  1.0  0.0  1.0  1.0  0.0  NaN
8  NaN  NaN  NaN  0.0  NaN  NaN  NaN  NaN  1.0  NaN
9  0.0  NaN  0.0  NaN  NaN  0.0  NaN  1.0  1.0  0.0

In [66]: pd.set_option("max_info_rows", 11)

In [67]: df.info()
<class 'pandas.DataFrame'>
RangeIndex: 10 entries, 0 to 9
Data columns (total 10 columns):
 #   Column  Non-Null Count  Dtype  
---  ------  --------------  -----  
 0   0       8 non-null      float64
 1   1       3 non-null      float64
 2   2       7 non-null      float64
 3   3       6 non-null      float64
 4   4       7 non-null      float64
 5   5       6 non-null      float64
 6   6       2 non-null      float64
 7   7       6 non-null      float64
 8   8       6 non-null      float64
 9   9       6 non-null      float64
dtypes: float64(10)
memory usage: 932.0 bytes

In [68]: pd.set_option("max_info_rows", 5)

In [69]: df.info()
<class 'pandas.DataFrame'>
RangeIndex: 10 entries, 0 to 9
Data columns (total 10 columns):
 #   Column  Dtype  
---  ------  -----  
 0   0       float64
 1   1       float64
 2   2       float64
 3   3       float64
 4   4       float64
 5   5       float64
 6   6       float64
 7   7       float64
 8   8       float64
 9   9       float64
dtypes: float64(10)
memory usage: 932.0 bytes

In [70]: pd.reset_option("max_info_rows")
```

`display.precision`은 출력 표시 정밀도를 소수 자릿수로 설정합니다.

```ipython
In [71]: df = pd.DataFrame(np.random.randn(5, 5))

In [72]: pd.set_option("display.precision", 7)

In [73]: df
Out[73]: 
           0          1          2          3          4
0 -1.1506406 -0.7983341 -0.5576966  0.3813531  1.3371217
1 -1.5310949  1.3314582 -0.5713290 -0.0266708 -1.0856630
2 -1.1147378 -0.0582158 -0.4867681  1.6851483  0.1125723
3 -1.4953086  0.8984347 -0.1482168 -1.5960698  0.1596530
4  0.2621358  0.0362196  0.1847350 -0.2550694 -0.2710197

In [74]: pd.set_option("display.precision", 4)

In [75]: df
Out[75]: 
        0       1       2       3       4
0 -1.1506 -0.7983 -0.5577  0.3814  1.3371
1 -1.5311  1.3315 -0.5713 -0.0267 -1.0857
2 -1.1147 -0.0582 -0.4868  1.6851  0.1126
3 -1.4953  0.8984 -0.1482 -1.5961  0.1597
4  0.2621  0.0362  0.1847 -0.2551 -0.2710
```

`display.chop_threshold`는 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")나 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 표시할 때 0으로 반올림하는 임곗값을 설정합니다. 이 설정은 숫자가 저장되는 정밀도를 바꾸지 않습니다.

```ipython
In [76]: df = pd.DataFrame(np.random.randn(6, 6))

In [77]: pd.set_option("chop_threshold", 0)

In [78]: df
Out[78]: 
        0       1       2       3       4       5
0  1.2884  0.2946 -1.1658  0.8470 -0.6856  0.6091
1 -0.3040  0.6256 -0.0593  0.2497  1.1039 -1.0875
2  1.9980 -0.2445  0.1362  0.8863 -1.3507 -0.8863
3 -1.0133  1.9209 -0.3882 -2.3144  0.6655  0.4026
4  0.3996 -1.7660  0.8504  0.3881  0.9923  0.7441
5 -0.7398 -1.0549 -0.1796  0.6396  1.5850  1.9067

In [79]: pd.set_option("chop_threshold", 0.5)

In [80]: df
Out[80]: 
        0       1       2       3       4       5
0  1.2884  0.0000 -1.1658  0.8470 -0.6856  0.6091
1  0.0000  0.6256  0.0000  0.0000  1.1039 -1.0875
2  1.9980  0.0000  0.0000  0.8863 -1.3507 -0.8863
3 -1.0133  1.9209  0.0000 -2.3144  0.6655  0.0000
4  0.0000 -1.7660  0.8504  0.0000  0.9923  0.7441
5 -0.7398 -1.0549  0.0000  0.6396  1.5850  1.9067

In [81]: pd.reset_option("chop_threshold")
```

`display.colheader_justify`는 머리글의 맞춤을 제어합니다. 옵션은 `'right'`와 `'left'`입니다.

```ipython
In [82]: df = pd.DataFrame(
   ....:     np.array([np.random.randn(6), np.random.randint(1, 9, 6) * 0.1, np.zeros(6)]).T,
   ....:     columns=["A", "B", "C"],
   ....:     dtype="float",
   ....: )
   ....: 

In [83]: pd.set_option("colheader_justify", "right")

In [84]: df
Out[84]: 
        A    B    C
0  0.1040  0.1  0.0
1  0.1741  0.5  0.0
2 -0.4395  0.4  0.0
3 -0.7413  0.8  0.0
4 -0.0797  0.4  0.0
5 -0.9229  0.3  0.0

In [85]: pd.set_option("colheader_justify", "left")

In [86]: df
Out[86]: 
   A       B    C  
0  0.1040  0.1  0.0
1  0.1741  0.5  0.0
2 -0.4395  0.4  0.0
3 -0.7413  0.8  0.0
4 -0.0797  0.4  0.0
5 -0.9229  0.3  0.0

In [87]: pd.reset_option("colheader_justify")
```

## 숫자 서식

pandas에서는 콘솔에 숫자가 표시되는 방식도 설정할 수 있습니다. `display.precision`을 사용해 소수 자릿수를 제어하세요.

```ipython
In [88]: import numpy as np

In [89]: pd.set_option("display.precision", 2)

In [90]: s = pd.Series(np.random.randn(5), index=["a", "b", "c", "d", "e"])

In [91]: s / 1.0e3
Out[91]: 
a    3.04e-04
b   -7.21e-04
c   -6.23e-04
d    6.48e-04
e   -1.94e-03
dtype: float64

In [92]: s / 1.0e6
Out[92]: 
a    3.04e-07
b   -7.21e-07
c   -6.23e-07
d    6.48e-07
e   -1.94e-06
dtype: float64
```

개별 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 반올림을 구체적으로 제어하려면 [`round()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.round.html#pandas.DataFrame.round "(pandasref에서)")를 사용하세요

## 유니코드 서식

경고

이 옵션을 활성화하면 DataFrame과 Series의 출력이 느려집니다. 실제로 필요할 때만 사용하세요.

중국어, 일본어, 한국어 문자와 대부분의 이모지 같은 일부 유니코드 문자는 라틴 문자보다 두 배 넓게 표시됩니다. DataFrame이나 Series에 이러한 문자가 있으면 기본 출력 모드에서 제대로 정렬되지 않을 수 있습니다.

```ipython
In [93]: df = pd.DataFrame({"国籍": ["UK", "日本"], "名前": ["Alice", "しのぶ"], "emoji": ["💾", "🤓🤘"]})

In [94]: df
Out[94]: 
   国籍     名前 emoji
0  UK  Alice     💾
1  日本    しのぶ    🤓🤘
```

`display.unicode.east_asian_width`를 활성화하면 pandas가 각 문자의 [East Asian Width](https://unicode.org/reports/tr11/) 프로퍼티를 확인할 수 있으며, 이 프로퍼티는 이름과 달리 대부분의 이모지도 넓은 문자로 표시합니다. 이 옵션을 `True`로 설정하면 이러한 문자를 제대로 정렬할 수 있습니다.

```ipython
In [95]: pd.set_option("display.unicode.east_asian_width", True)

In [96]: df
Out[96]: 
   国籍    名前 emoji
0    UK   Alice    💾
1  日本  しのぶ  🤓🤘
```

또한 너비가 “모호한” 유니코드 문자는 터미널 설정이나 인코딩에 따라 너비가 1자 또는 2자일 수 있습니다. `display.unicode.ambiguous_as_wide` 옵션을 사용해 이 모호성을 처리할 수 있습니다.

기본적으로 아래 예제의 “¡”(거꾸로 된 느낌표) 같은 “모호한” 문자의 너비는 1로 간주합니다.

```ipython
In [97]: df = pd.DataFrame({"a": ["xxx", "¡¡"], "b": ["yyy", "¡¡"]})

In [98]: df
Out[98]: 
     a    b
0  xxx  yyy
1   ¡¡   ¡¡
```

`display.unicode.ambiguous_as_wide`를 활성화하면 pandas는 이러한 문자의 너비를 2로 해석합니다. (이 옵션은 `display.unicode.east_asian_width`가 활성화되어 있을 때만 효과가 있다는 점에 유의하세요.)

그러나 이 옵션을 터미널에 맞지 않게 설정하면 이러한 문자가 잘못 정렬됩니다.

```ipython
In [99]: pd.set_option("display.unicode.ambiguous_as_wide", True)

In [100]: df
Out[100]: 
      a     b
0   xxx   yyy
1  ¡¡  ¡¡
```

## 테이블 스키마 표시

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")과 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")는 기본적으로 테이블 스키마 표현을 게시합니다. `display.html.table_schema` 옵션으로 이를 전역에서 활성화할 수 있습니다.

```ipython
In [101]: pd.set_option("display.html.table_schema", True)
```

`'display.max_rows'`만 직렬화되어 게시됩니다.
