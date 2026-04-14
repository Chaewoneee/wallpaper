# 📌 Project Wall: macOS-Themed Shared Wall Service PRD

## 1. 프로젝트 개요 (Project Overview)
**Project Wall**은 사용자가 macOS 데스크탑 환경과 같은 웹 기반 공간에서 포스트잇 형식의 낙서(메모)를 남기고 소통할 수 있는 SNS형 공유 메모 서비스입니다. 누구나 자신만의 담벼락을 만들 수 있으며, 4자리 비밀번호를 이용한 간편한 등록 및 수정 시스템을 통해 높은 접근성과 익명성을 제공합니다.

## 2. 핵심 기능 (Core Features)

### 2.1. 담벼락(Wall) 관리
- **생성**: 로그인한 사용자는 자신만의 고유한 담벼락을 생성할 수 있음.
- **공유**: 생성된 담벼락은 고유 URL을 통해 누구나 접속 가능.

### 2.2. 포스트잇(Post-it) 낙서 기능
- **간편 등록**: 별도의 회원가입 없이 4자리 숫자 비밀번호를 입력하여 즉시 낙서 등록.
- **작성 설정**: 직접 별명(닉네임) 설정 가능 및 '익명' 선택 기능 제공.
- **수정 및 삭제**: 등록 시 설정한 4자리 비밀번호를 통해 본인의 내용 수정 가능.

### 2.3. 상호작용 (Social Features)
- **댓글(Comment)**: 다른 사람이 남긴 포스트잇에 댓글을 달아 소통할 수 있음.
- **이모지 반응**: 포스트잇에 다양한 이모지를 남길 수 있는 기능.

## 3. 디자인 가이드라인 (Design Aesthetics)

### 3.1. 데스크탑 환경 (macOS Theme)
- **배경**: 단순한 이미지가 아닌, 상단에 **Menu Bar**가 있고 하단에 **Dock**이 있는 실제 macOS 노트북 화면 디자인 구현.
- **레이아웃**: 전체적인 분위기가 macOS의 깔끔하고 세련된 데스크탑 느낌을 유지.

### 3.2. 포스트잇 디자인 (Finder Style)
- **UI**: macOS의 **Finder 창** 디자인을 그대로 차용.
- **구성 요소**: 좌측 상단의 신호등 버튼(닫기, 최소화, 확대), 상단의 툴바 느낌을 살린 포스트잇 창.

## 4. 기술 스택 (Tech Stack)
- **Frontend**: Next.js (React), Javascript, HTML5, CSS3.
- **Styling**: Vanilla CSS (Premium Finish).
- **Backend/DB**: Supabase (PostgreSQL, Auth, Real-time).
- **Deployment**: Vercel.

## 5. 단계별 구현 계획 (Implementation Roadmap)

### 1단계: 프로젝트 환경 구축
- Next.js 초기 설정 및 Supabase 연동.
- 데이터베이스 스키마 설계 (`walls`, `posts`, `comments`, `reactions`).

### 2단계: macOS 데스크탑 UI 개발
- 상단 바(Menu Bar) 및 하단 Dock 컴포넌트 구현.
- macOS 스타일 배경화면 및 전반적인 레이아웃 테마 적용.

### 3단계: Finder 창 스타일 포스트잇 구현
- Finder 윈도우 UI를 가진 포스트잇 컴포넌트 제작.
- 포스트잇 생성 모달 (닉네임/익명 선택, 4자리 비밀번호 입력 필드 포함).

### 4단계: 실시간 기능 및 상호작용 구현
- Supabase Real-time을 활용한 실시간 낙서 표시.
- 댓글 및 이모지 반응 기능 개발.
- 비밀번호 기반 수정/삭제 로직 구현.

### 5단계: 배포 및 최적화
- Vercel 배포 및 최종 UI/UX 폴리싱.
