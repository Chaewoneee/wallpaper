# 📋 TASK: macOS-Themed Shared Wall Service Implementation

이 문서는 `PRD.md`에 정의된 요구사항을 바탕으로 서비스를 구축하기 위한 단계별 작업 리스트입니다.

## 1단계: 프로젝트 환경 및 데이터베이스 (Foundation)
- [x] Next.js (App Router) 초기화 및 기본 레이아웃 설정
- [x] Supabase 프로젝트 생성 및 연동 (`lib/supabase.ts`)
- [ ] 데이터베이스 스키마 설계 및 적용
    - [ ] `walls` 테이블: `id`, `slug`, `title`, `theme_config`
    - [ ] `posts` 테이블: `content`, `author_name`, `password` (4자리), `color`, `is_anonymous`
    - [ ] `comments` 테이블: `post_id`, `content`, `author_name`
    - [ ] `reactions` 테이블: `post_id`, `emoji`, `count`
- [ ] Row Level Security (RLS) 정책 설정 (비밀번호 기반 수정/삭제 지원)

## 2단계: macOS 데스크탑 환경 UI (The "Desktop" Look)
- [x] `globals.css` 디자인 시스템 구축 (Solid macOS 컬러, 서체, 텍스처 배경)
- [x] `Header.tsx` 구현: macOS 상단 메뉴 바 (시계, 시스템 아이콘, 현재 벽면 이름)
- [x] `Dock.tsx` 구현: 하단 애플리케이션 독 (Add Note, My Posts, Auth 기능 연결)
- [x] 레이아웃에 macOS 스타일 "Wall" 분위기의 배경 적용

## 3단계: Finder 창 스타일 포스트잇 (The Windows)
- [x] `PostIt.tsx` 구현: Finder 윈도우 스타일의 카드 컴포넌트
    - [x] 좌상단 신호등 제어 버튼 UI (빨강, 노랑, 초록)
    - [x] 상단 툴바 영역 및 본문 영역 분리
- [x] `CreatePostModal.tsx` 구현: 낙서 등록 모달
    - [x] 4자리 숫자 비밀번호 입력 필드
    - [x] 별명 입력 및 익명 토글 버튼
    - [x] 포스트잇 색상 선택기

## 4단계: 상호작용 및 실시간 기능 (Soul of the App)
- [x] Supabase Real-time 연동: 새로운 낙서 등록 시 전체 화면에 실시간 반영
- [x] 이모지 반응 기능 구현: 포스트잇 하단 이모지 클릭 시 카운팅 및 실시간 업데이트
- [x] 댓글 시스템 구현: 특정 포스트잇 클릭 시 댓글 목록 조회 및 등록
- [x] 비밀번호 검증 로직 구현: 4자리 비밀번호를 통한 본인 글 수정/삭제 기능

## 5단계: 폴리싱 및 배포 (Final Touch)
- [x] Framer Motion을 활용한 윈도우 팝업 및 독 애니메이션 강화
- [x] 반응형 웹 디자인 최적화 (모바일에서도 데스크탑 경험 유지)
- [ ] Vercel을 통한 최종 배포

---
**Status**: 🚀 Implementation Ready
**Last Updated**: 2026-04-14
