export default [
	{
	  path: '/user',
	  layout: false,
	  routes: [
		{
		  path: '/user/login',
		  layout: false,
		  name: 'login',
		  component: './user/Login',
		},
		{
		  path: '/user',
		  redirect: '/user/login',
		},
	  ],
	},
  
	{
	  path: '/dashboard',
	  name: 'Dashboard',
	  component: './TrangChu',
	  icon: 'HomeOutlined',
	},
  
	// ===== CÁC BÀI THỰC HÀNH =====
	{
	  path: '/TH01',
	  name: 'TH01',
	  component: './TH01',
	},
	{
	  path: '/TH02',
	  name: 'TH02',
	  component: './TH02',
	},
	{
	  path: '/TH03',
	  name: 'TH03',
	  component: './TH03',
	},
	{
	  path: '/TH04',
	  name: 'TH04',
	  component: './TH04',
	},
	{
	  path: '/TH05',
	  name: 'TH05',
	  component: './TH05',
	},
	{
	  path: '/TH06',
	  name: 'TH06',
	  component: './TH06',
	},
	{
	  path: '/TH07',
	  name: 'TH07',
	  component: './TH07',
	},
	{
	  path: '/TH08',
	  name: 'TH08',
	  component: './TH08',
	},
  
	// ✅ TH09 (mới thêm)
	{
	  path: '/TH09',
	  name: 'TH09',
	  component: './TH09',
	},
  
	// TRANG MẶC ĐỊNH
	{
	  path: '/',
	  redirect: '/TH01',
	},
  
	// 404
	{
	  component: './exception/404',
	},
  ];