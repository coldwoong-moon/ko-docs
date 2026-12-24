<!-- 원문: https://www.postgresql.org/docs/19/install-getsource.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 17.2. 소스 얻기 {#INSTALL-GETSOURCE}

릴리스된 버전의 PostgreSQL 소스 코드는 웹사이트의 다운로드 섹션 [https://www.postgresql.org/ftp/source/](https://www.postgresql.org/ftp/source/)에서 얻을 수 있습니다. 원하는 `postgresql-version.tar.gz` 또는 `postgresql-version.tar.bz2` 파일을 내려받은 다음 압축을 풉니다.

```text
tar xf postgresql-version.tar.bz2
```

그러면 현재 디렉터리 아래에 PostgreSQL 소스가 담긴 `postgresql-version` 디렉터리가 만들어집니다. 나머지 설치 절차를 위해 그 디렉터리로 이동하세요.

또는 Git 버전 관리 시스템을 사용할 수도 있습니다. 자세한 내용은 [I.1절](https://www.postgresql.org/docs/19/git.html)을 참고하세요.
