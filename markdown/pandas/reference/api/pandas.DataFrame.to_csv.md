<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_csv.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.to_csv

**DataFrame.to_csv(*path_or_buf=None*, *, *sep=','*, *na_rep=''*, *float_format=None*, *columns=None*, *header=True*, *index=True*, *index_label=None*, *mode='w'*, *encoding=None*, *compression='infer'*, *quoting=None*, *quotechar='"'*, *lineterminator=None*, *chunksize=None*, *date_format=None*, *doublequote=True*, *escapechar=None*, *decimal='.'*, *errors='strict'*, *storage_options=None*)**
  객체를 쉼표로 구분된 값(csv) 파일에 씁니다.

  기본적으로 결과 파일에는 행 인덱스와 열 헤더가 포함됩니다. 구분자, 인코딩, 압축 등을 사용자 정의할 수 있습니다. 출력은 파일 경로나 파일 유사 버퍼에 쓰거나 문자열로 반환할 수 있습니다.

  **매개변수:**
    **path_or_buf : str, path object, file-like object, or None, default None**
      문자열, 경로 객체(os.PathLike[str] 구현) 또는 write() 함수를 구현하는 파일 유사 객체입니다. None이면 결과를 문자열로 반환합니다. 바이너리가 아닌 파일 객체를 전달하는 경우 newline=’’으로 열어 범용 줄 바꿈을 비활성화해야 합니다. 바이너리 파일 객체를 전달하는 경우 mode에 ‘b’가 포함되어야 할 수 있습니다.

    **sep : str, default ‘,’**
      길이가 1인 문자열입니다. 출력 파일의 필드 구분자입니다.

    **na_rep : str, default ‘’**
      결측 데이터의 표현입니다.

    **float_format : str, Callable, default None**
      부동소수점 숫자의 형식 문자열입니다. Callable을 지정하면 decimal과 같은 다른 숫자 형식 매개변수보다 우선합니다.

    **columns : sequence, optional**
      쓸 열입니다.

    **header : bool or list of str, default True**
      열 이름을 씁니다. 문자열 리스트를 지정하면 열 이름의 별칭으로 간주합니다.

    **index : bool, default True**
      행 이름(인덱스)을 씁니다.

    **index_label : str or sequence, or False, default None**
      원하는 경우 인덱스 열에 사용할 열 레이블입니다. None이고 header와 index가 True이면 인덱스 이름을 사용합니다. 객체가 MultiIndex를 사용하면 시퀀스를 지정해야 합니다. False이면 인덱스 이름의 필드를 출력하지 않습니다. R에서 더 쉽게 가져오려면 index_label=False를 사용하세요.

    **mode : {‘w’, ‘x’, ‘a’}, default ‘w’**
      파일 열기를 제어하기 위해 open(mode=) 또는 fsspec.open(mode=)에 전달됩니다. 일반적인 값은 다음과 같습니다.

      - ‘w’, 먼저 파일을 비웁니다.
      - ‘x’, 배타적으로 생성하며, 파일이 이미 존재하면 실패합니다.
      - ‘a’, 파일이 존재하면 파일 끝에 추가합니다.

    **encoding : str, 선택 사항**
      출력 파일에 사용할 인코딩을 나타내는 문자열이며, 기본값은 ‘utf-8’입니다. path_or_buf가 바이너리가 아닌 파일 객체이면 encoding은 지원되지 않습니다.

    **compression : str or dict, default ‘infer’**
      출력 데이터를 즉석에서 압축하는 데 사용합니다. ‘infer’이고 ‘path_or_buf’가 경로 유사 객체이면 확장자 ‘.gz’, ‘.bz2’, ‘.zip’, ‘.xz’, ‘.zst’, ‘.tar’, ‘.tar.gz’, ‘.tar.xz’, ‘.tar.bz2’에서 압축 방식을 감지합니다(그 밖의 경우 압축하지 않습니다). 압축하지 않으려면 `None`으로 설정하세요. 키 `'method'`를 {`'zip'`, `'gzip'`, `'bz2'`, `'zstd'`, `'xz'`, `'tar'`} 중 하나로 설정한 dict일 수도 있으며, 다른 키-값 쌍은 각각 `zipfile.ZipFile`, `gzip.GzipFile`, `bz2.BZ2File`, `zstandard.ZstdCompressor`, `lzma.LZMAFile`, `tarfile.TarFile`에 전달됩니다. 예를 들어 더 빠르게 압축하고 재현 가능한 gzip 아카이브를 만들려면 다음을 전달할 수 있습니다. `compression={'method': 'gzip', 'compresslevel': 1, 'mtime': 1}`.

      > 압축 모드가 ‘zip’이면, 키 ‘method’를 압축 모드로 하고 다른 항목을 추가 압축 옵션으로 하는 dict일 수 있습니다.
      >
      > 압축 옵션을 dict의 키로 전달하는 방식은 압축 모드 ‘gzip’, ‘bz2’, ‘zstd’, ‘zip’에서 지원됩니다.

    **quoting : csv 모듈의 선택적 상수**
      기본값은 csv.QUOTE_MINIMAL입니다. float_format을 설정했다면 float가 문자열로 변환되므로 csv.QUOTE_NONNUMERIC은 이를 숫자가 아닌 값으로 취급합니다.

    **quotechar : str, default ‘"’**
      길이가 1인 문자열입니다. 필드를 따옴표로 묶는 데 사용하는 문자입니다.

    **lineterminator : str, 선택 사항**
      출력 파일에 사용할 줄 바꿈 문자 또는 문자 시퀀스입니다. 기본값은 os.linesep이며, 이 메서드를 호출하는 OS에 따라 달라집니다(예: linux는 ‘\n’, Windows는 ‘\r\n’).

    **chunksize : int or None**
      한 번에 쓸 행의 수입니다.

    **date_format : str, default None**
      datetime 객체의 형식 문자열입니다.

    **doublequote : bool, default True**
      필드 안의 quotechar를 따옴표로 처리하는 방식을 제어합니다.

    **escapechar : str, default None**
      길이가 1인 문자열입니다. 필요한 경우 sep과 quotechar를 이스케이프하는 데 사용하는 문자입니다.

    **decimal : str, default ‘.’**
      소수 구분자로 인식하는 문자입니다. 예를 들어 유럽 데이터에는 ‘,’를 사용합니다.

    **errors : str, default ‘strict’**
      인코딩 및 디코딩 오류를 처리하는 방법을 지정합니다. 전체 옵션 목록은 [`open()`](../../../python/builtins/functions.md#open "(in Python v3.15)")의 errors 인수를 참고하세요.

    **storage_options : dict, optional**
      호스트, 포트, 사용자 이름, 비밀번호 등 특정 스토리지 연결에 필요한 추가 옵션입니다. HTTP(S) URL의 경우 키-값 쌍이 헤더 옵션으로 `urllib.request.Request`에 전달됩니다. 그 밖의 URL(예: “s3://”나 “gcs://”로 시작하는 URL)의 경우 키-값 쌍이 `fsspec.open`에 전달됩니다. 자세한 내용은 `fsspec`과 `urllib`를 참고하고, 스토리지 옵션에 대한 더 많은 예제는 [여기](https://pandas.pydata.org/docs/user_guide/io.html?highlight=storage_options#reading-writing-remote-files)를 참고하세요.

  **반환값:**
    **None or str**
      path_or_buf가 None이면 결과 csv 형식을 문자열로 반환합니다. 그렇지 않으면 None을 반환합니다.

  더 보기

  **[`read_csv`](pandas.read_csv.md#pandas.read_csv "pandas.read_csv")**
    CSV 파일을 DataFrame으로 불러옵니다.

  **[`to_excel`](pandas.DataFrame.to_excel.md#pandas.DataFrame.to_excel "pandas.DataFrame.to_excel")**
    DataFrame을 Excel 파일로 씁니다.

  예제

  인덱스 없이 ‘df’를 담은 ‘out.csv’ 만들기

  ```python
  >>> df = pd.DataFrame(
  ...     [["Raphael", "red", "sai"], ["Donatello", "purple", "bo staff"]],
  ...     columns=["name", "mask", "weapon"],
  ... )
  >>> df.to_csv("out.csv", index=False)
  ```

  ‘out.csv’를 담은 ‘out.zip’ 만들기

  ```python
  >>> df.to_csv(index=False)
  'name,mask,weapon\nRaphael,red,sai\nDonatello,purple,bo staff\n'
  >>> compression_opts = dict(
  ...     method="zip", archive_name="out.csv"
  ... )
  >>> df.to_csv(
  ...     "out.zip", index=False, compression=compression_opts
  ... )
  ```

  새 폴더나 중첩 폴더에 csv 파일을 쓰려면 먼저 Pathlib이나 os를 사용해 폴더를 만들어야 합니다.

  ```python
  >>> from pathlib import Path
  >>> filepath = Path("folder/subfolder/out.csv")
  >>> filepath.parent.mkdir(parents=True, exist_ok=True)
  >>> df.to_csv(filepath)
  ```

  ```python
  >>> import os
  >>> os.makedirs("folder/subfolder", exist_ok=True)
  >>> df.to_csv("folder/subfolder/out.csv")
  ```

  float를 소수점 둘째 자리까지 형식화합니다.

  ```python
  >>> df.to_csv("out1.csv", float_format="%.2f")
  ```

  과학적 표기법으로 float를 형식화합니다.

  ```python
  >>> df.to_csv("out2.csv", float_format="{:.2e}".format)
  ```
