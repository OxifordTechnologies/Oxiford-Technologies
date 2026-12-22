insert into public.services (
  slug,
  title,
  short_description,
  description,
  problems_solved,
  key_features,
  approach,
  icon,
  display_order,
  is_published
) values (
  'mobile-app-development',
  'Mobile Application Development',
  'Mobile applications shaped around the needs of your customers and team.',
  'We plan and build mobile applications around a clear user need, with thoughtful onboarding, secure accounts and reliable connections to your services.',
  array['Customers need a mobile experience beyond a website','Staff rely on disconnected tools while away from a desk','A product idea needs a focused first mobile release'],
  array['User flows designed for small screens','Secure sign-in and API integration','Notifications where they genuinely help','Device testing and release guidance'],
  'We validate the core mobile use case, prototype essential screens, build and test on target devices, then prepare a measured release.',
  'Smartphone',
  9,
  true
)
on conflict (slug) do update set
  title = excluded.title,
  short_description = excluded.short_description,
  description = excluded.description,
  problems_solved = excluded.problems_solved,
  key_features = excluded.key_features,
  approach = excluded.approach,
  icon = excluded.icon,
  display_order = excluded.display_order;
